import { NextRequest, NextResponse } from 'next/server';
import { uploadAudioSample } from '@/lib/file-upload';
import fs from 'fs';
import path from 'path';

// Ensure audio samples directory exists
const AUDIO_SAMPLES_DIR = path.join(process.cwd(), 'public', 'audio', 'samples');
if (!fs.existsSync(AUDIO_SAMPLES_DIR)) {
  fs.mkdirSync(AUDIO_SAMPLES_DIR, { recursive: true });
}

export async function POST(request: NextRequest) {
  console.log('Processing file upload request');
  
  try {
    const formData = await request.formData();
    console.log('Form data received:', formData.has('audioFile'));
    
    const audioFile = formData.get('audioFile') as File;

    if (!audioFile) {
      console.error('No audio file provided in the request');
      return NextResponse.json(
        { success: false, error: 'No audio file provided' },
        { status: 400 }
      );
    }

    console.log('Received audio file:', audioFile.name, 'Size:', audioFile.size, 'Type:', audioFile.type);
    
    // Validate file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (audioFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds the 10MB limit' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'];
    if (!validTypes.includes(audioFile.type)) {
      console.warn('File type not in allowed list:', audioFile.type);
      // Continue anyway but log warning
    }

    const result = await uploadAudioSample(audioFile);

    if (!result.success) {
      console.error('Upload failed:', result.error);
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    console.log('Upload successful, file saved as:', result.filename);
    return NextResponse.json({
      success: true,
      filename: result.filename
    });
  } catch (error) {
    console.error('Error handling file upload:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process file upload' },
      { status: 500 }
    );
  }
}

// Set max file size for uploads (10MB)
export const config = {
  api: {
    bodyParser: false,
    responseLimit: '10mb',
  },
}; 