import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Directory for audio samples
const AUDIO_SAMPLES_DIR = path.join(process.cwd(), 'public', 'audio', 'samples');
// Directory for generated audio
const AUDIO_GENERATED_DIR = path.join(process.cwd(), 'public', 'audio', 'generated');

// Ensure directory exists
const ensureDirectoryExists = (dir: string) => {
  if (!fs.existsSync(dir)) {
    console.log(`Creating directory: ${dir}`);
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Directory created: ${dir}`);
  }
};

// Initialize directories
ensureDirectoryExists(AUDIO_SAMPLES_DIR);
ensureDirectoryExists(AUDIO_GENERATED_DIR);

interface UploadResult {
  success: boolean;
  filename?: string;
  error?: string;
}

// Upload audio sample and return unique filename
export const uploadAudioSample = async (file: File): Promise<UploadResult> => {
  console.log(`Starting upload for file: ${file.name}`);
  
  try {
    // Get file extension from name
    const fileExtension = path.extname(file.name).toLowerCase();
    const validExtensions = ['.mp3', '.wav', '.ogg', '.m4a', '.mp4'];
    
    // Validate file type
    if (!validExtensions.includes(fileExtension)) {
      console.warn(`Invalid file extension: ${fileExtension}`);
      return {
        success: false,
        error: 'Invalid file type. Only MP3, WAV, OGG, and M4A files are allowed.'
      };
    }
    
    // Create unique filename
    const uniqueFilename = `voice-sample-${uuidv4().substring(0, 8)}${fileExtension}`;
    const filePath = path.join(AUDIO_SAMPLES_DIR, uniqueFilename);
    
    console.log(`Saving to: ${filePath}`);
    
    // Convert File to buffer and save
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Ensure the directory exists again (just to be sure)
    ensureDirectoryExists(AUDIO_SAMPLES_DIR);
    
    // Write the file
    fs.writeFileSync(filePath, buffer);
    console.log(`File saved successfully: ${uniqueFilename}`);
    
    return {
      success: true,
      filename: uniqueFilename
    };
  } catch (error) {
    console.error('Error uploading audio sample:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload audio sample.'
    };
  }
};

// Delete audio sample file
export const deleteAudioSample = (filename: string): boolean => {
  try {
    const filePath = path.join(AUDIO_SAMPLES_DIR, filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`Deleted audio sample: ${filename}`);
      return true;
    }
    
    console.warn(`File not found for deletion: ${filename}`);
    return false;
  } catch (error) {
    console.error('Error deleting audio sample:', error);
    return false;
  }
};

// Save generated audio from buffer
export const saveGeneratedAudio = (buffer: Buffer, text: string): UploadResult => {
  try {
    // Create a unique filename (20 characters as requested)
    const uniqueId = uuidv4().replace(/-/g, '').substring(0, 16);
    const timestamp = Date.now().toString(36).substring(0, 4);
    const uniqueFilename = `gen-${uniqueId}${timestamp}.mp3`;
    
    const filePath = path.join(AUDIO_GENERATED_DIR, uniqueFilename);
    
    console.log(`Saving generated audio to: ${filePath}`);
    
    // Ensure the directory exists
    ensureDirectoryExists(AUDIO_GENERATED_DIR);
    
    // Write the file
    fs.writeFileSync(filePath, buffer);
    console.log(`Generated audio saved successfully: ${uniqueFilename}`);
    
    return {
      success: true,
      filename: uniqueFilename
    };
  } catch (error) {
    console.error('Error saving generated audio:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save generated audio.'
    };
  }
};

export default {
  uploadAudioSample,
  deleteAudioSample,
  saveGeneratedAudio
}; 