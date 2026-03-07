import { NextRequest, NextResponse } from "next/server";
import { getUserSessionAndRole } from "@/lib/serverAuth";
import { sendAudioToTelegram } from "@/lib/telegram";
import { getUserById } from "@/db/users";
import { getSessionByToken } from "@/db/sessions";
import path from "path";
import fs from "fs";

export async function POST(req: NextRequest) {
  try {
    // Parse the request body
    const { audioFilename, text, token } = await req.json();
    
    // Validate request body
    if (!audioFilename) {
      return NextResponse.json({ error: "Missing audio filename" }, { status: 400 });
    }
    
    let userId;
    
    // If token is provided in the request body, use it to get the user
    if (token) {
      const sessionResult = await getSessionByToken(token);
      if (sessionResult && sessionResult.userId) {
        userId = sessionResult.userId;
      } else {
        return NextResponse.json({ 
          error: "Invalid session token",
          success: false
        }, { status: 401 });
      }
    } else {
      // Fallback to getting user from session (for API calls)
      const { user } = await getUserSessionAndRole();
      
      // If no user found, return unauthorized
      if (!user) {
        return NextResponse.json({ 
          error: "Unauthorized access",
          success: false
        }, { status: 401 });
      }
      
      userId = user.id;
    }

    // Get full user details including Telegram ID
    const userDetails = await getUserById(userId);
    if (!userDetails) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if the user has a Telegram ID
    if (!userDetails.telegramId || userDetails.telegramId.trim() === '') {
      return NextResponse.json({ 
        error: "No Telegram ID associated with your account. Please configure your Telegram ID in your profile settings.",
        success: false,
        code: 'NO_TELEGRAM_ID'
      }, { status: 400 });
    }
      
    const chatId = userDetails.telegramId;

    // Validate audioFilename
    if (!audioFilename || typeof audioFilename !== 'string' || audioFilename.trim() === '') {
      return NextResponse.json({ 
        error: "Invalid audio filename",
        success: false
      }, { status: 400 });
    }
    
    // Security check to prevent directory traversal
    if (audioFilename.includes('..') || audioFilename.includes('/') || audioFilename.includes('\\')) {
      return NextResponse.json({ 
        error: "Invalid audio filename",
        success: false
      }, { status: 400 });
    }
    
    // Prepare the full file path
    const audioFilePath = path.join(process.cwd(), "public", "audio", "generated", audioFilename);
    
    // Check if the file exists
    if (!fs.existsSync(audioFilePath)) {
      console.error(`Audio file not found for Telegram: ${audioFilePath}`);
      return NextResponse.json({ 
        error: "Audio file not found",
        success: false
      }, { status: 404 });
    }
    
    // Create caption text if not provided
    const finalCaption = text && typeof text === 'string'
      ? `🎙️ Generated audio: "${text.substring(0, 100)}${text.length > 100 ? '...' : ''}"`
      : "🎙️ Generated audio";

    // Send the audio file to Telegram
    await sendAudioToTelegram(chatId, audioFilePath, finalCaption);
    
    return NextResponse.json({
      success: true,
      message: "Audio sent to Telegram successfully"
    });
  } catch (error: any) {
    console.error("Error sending audio to Telegram:", error);
    return NextResponse.json(
      { 
        error: "Failed to send audio to Telegram", 
        details: error.message 
      },
      { status: 500 }
    );
  }
} 