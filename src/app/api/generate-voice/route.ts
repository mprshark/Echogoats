import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { incrementUserAudioCount } from "@/db/users";
import { addAudioGeneration } from "@/db/audio_generations";
import { validateSession } from "@/db/sessions";
import fs from "fs";
import path from "path";
import https from "https";

// Define session user with id
interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
  username?: string;
}

export async function POST(req: NextRequest) {
  try {
    // Get request data including session token
    const { text, voiceId, modelId, stability, similarityBoost, sessionToken } = await req.json();
    
    // Validate request body
    if (!text || !voiceId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Determine user ID from session token if provided
    let userId = 'user-default-admin'; // Default fallback user
    let modelName = modelId || "eleven_multilingual_v2"; // Default model

    // Validate session token if provided
    if (sessionToken) {
      const { valid, session } = await validateSession(sessionToken);
      if (valid && session) {
        userId = session.userId;
      }
    }

    // Generate a unique filename with 20 characters
    const uniqueId = Math.random().toString(36).substring(2, 8);
    const timestamp = Date.now().toString(36).substring(0, 6);
    const uniqueFilename = `gen-${uniqueId}${timestamp}.mp3`;
    
    // Record the generation as "processing" initially
    const audioGeneration = await addAudioGeneration({
      userId: userId,
      text,
      voiceId,
      modelId: modelName,
      audioFilename: uniqueFilename,
      status: "processing"
    });

    if (!audioGeneration) {
      return NextResponse.json({ error: "Failed to record audio generation" }, { status: 500 });
    }

    // Make request to ElevenLabs API
    const apiKey = process.env.ELEVENLABS_API_KEY || "sk_cab7322c43100723e15c48bb08ecd0a18fe205bc5b587ac9";
    
    // Output file path
    const outputDir = path.join(process.cwd(), "public", "audio", "generated");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    const outputFile = path.join(outputDir, uniqueFilename);

    // Create request options
    const requestData = JSON.stringify({
      text,
      model_id: modelName,
      voice_settings: {
        stability: stability || 0.5,
        similarity_boost: similarityBoost || 0.75
      }
    });

    // Create a promise to make the HTTP request
    const generateAudio = new Promise<boolean>((resolve, reject) => {
      const options = {
        hostname: "api.elevenlabs.io",
        path: `/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
        method: "POST",
        headers: {
          "Xi-Api-Key": apiKey,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(requestData)
        }
      };

      console.log(`Calling ElevenLabs API for voice ID: ${voiceId}`);
      
      const request = https.request(options, (response) => {
        if (response.statusCode !== 200) {
          console.error(`ElevenLabs API error: ${response.statusCode}`);
          reject(new Error(`ElevenLabs API returned status code ${response.statusCode}`));
          return;
        }

        // Create write stream for the output file
        const fileStream = fs.createWriteStream(outputFile);
        
        // Pipe the response to the file
        response.pipe(fileStream);
        
        // Handle completion
        fileStream.on('finish', () => {
          fileStream.close();
          console.log(`Audio saved successfully to ${outputFile}`);
          resolve(true);
        });
        
        // Handle errors in the stream
        fileStream.on('error', (err) => {
          console.error(`Error writing audio file: ${err}`);
          reject(err);
        });
      });

      request.on("error", (error) => {
        console.error("Error making request to ElevenLabs API:", error);
        reject(error);
      });

      request.write(requestData);
      request.end();
    });

    try {
      // Wait for audio generation to complete
      await generateAudio;
      
      // Update the audio generation record to completed status
      await updateAudioGeneration({
        id: audioGeneration.id,
        status: "completed"
      });
      
      // Increment the user's audio generation count
      incrementUserAudioCount(userId);
      
      // Construct the audio URL
      const audioUrl = `/api/audio/${uniqueFilename}`;
      
      return NextResponse.json({
        success: true,
        audioUrl,
        audioFilename: uniqueFilename,
        metadata: {
          id: audioGeneration.id,
          text,
          voiceId,
          modelId: modelName,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      // Update the generation status to failed
      await updateAudioGeneration({
        id: audioGeneration.id,
        status: "failed"
      });
      
      console.error("Error generating audio:", error);
      return NextResponse.json({ error: "Failed to generate audio" }, { status: 500 });
    }
  } catch (error) {
    console.error("Error in voice generation:", error);
    return NextResponse.json(
      { error: "Failed to generate voice" },
      { status: 500 }
    );
  }
}

// Helper function to update audio generation status and filename
async function updateAudioGeneration(data: { id: string, status: 'processing' | 'completed' | 'failed', audioFilename?: string }) {
  try {
    const db = await (await import("@/db/db")).getDb();
    const stmt = db.prepare(`
      UPDATE audio_generations
      SET status = ?, audio_filename = COALESCE(?, audio_filename)
      WHERE id = ?
    `);
    
    stmt.run(data.status, data.audioFilename, data.id);
    return true;
  } catch (error) {
    console.error(`Error updating audio generation ${data.id}:`, error);
    return false;
  }
} 