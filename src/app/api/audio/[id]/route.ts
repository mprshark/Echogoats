import { NextRequest, NextResponse } from 'next/server';
import { join } from 'path';
import { promises as fs } from 'fs';
import { existsSync } from 'fs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 16 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params;
    const audioId = resolvedParams.id;

    // Validate audioId
    if (!audioId || typeof audioId !== 'string' || audioId.trim() === '') {
      return new NextResponse('Invalid audio file identifier', { status: 400 });
    }

    // Security check to prevent directory traversal
    if (audioId.includes('..') || audioId.includes('/') || audioId.includes('\\')) {
      return new NextResponse('Invalid audio file identifier', { status: 400 });
    }

    // Set the path to the audio file - check both generated and samples folders
    const generatedPath = join(process.cwd(), 'public', 'audio', 'generated', audioId);
    const samplesPath = join(process.cwd(), 'public', 'audio', 'samples', audioId);
    
    let audioPath;
    
    if (existsSync(generatedPath)) {
      audioPath = generatedPath;
    } else if (existsSync(samplesPath)) {
      audioPath = samplesPath;
    } else {
      console.error(`Audio file not found: ${audioId} (checked: ${generatedPath}, ${samplesPath})`);
      return new NextResponse('Audio file not found', { status: 404 });
    }

    // Read the file
    const audioBuffer = await fs.readFile(audioPath);
    
    if (!audioBuffer || audioBuffer.length === 0) {
      console.error(`Audio file is empty: ${audioId}`);
      return new NextResponse('Audio file is empty', { status: 500 });
    }
    
    // Determine the content type based on file extension
    let contentType = 'audio/mpeg'; // Default to MP3
    if (audioId.endsWith('.wav')) {
      contentType = 'audio/wav';
    } else if (audioId.endsWith('.ogg')) {
      contentType = 'audio/ogg';
    }

    // Return the audio file with appropriate headers
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': audioBuffer.length.toString(),
        'Cache-Control': 'public, max-age=3600',
        'Accept-Ranges': 'bytes',
      },
    });
  } catch (error) {
    console.error('Error serving audio file:', error);
    return new NextResponse('Error serving audio file', { status: 500 });
  }
} 