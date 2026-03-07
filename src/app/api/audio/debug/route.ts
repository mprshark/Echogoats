import { NextRequest, NextResponse } from 'next/server';
import { join } from 'path';
import { existsSync, readdirSync } from 'fs';

export async function GET(request: NextRequest) {
  try {
    // Get the filename from query params
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get('filename');
    
    // Base paths
    const publicPath = join(process.cwd(), 'public');
    const generatedPath = join(publicPath, 'audio', 'generated');
    const samplesPath = join(publicPath, 'audio', 'samples');
    
    // Check if directories exist
    const publicExists = existsSync(publicPath);
    const generatedExists = existsSync(generatedPath);
    const samplesExists = existsSync(samplesPath);
    
    // Get list of files in samples directory
    let sampleFiles = [];
    if (samplesExists) {
      try {
        sampleFiles = readdirSync(samplesPath);
      } catch (error) {
        console.error('Error reading samples directory:', error);
      }
    }
    
    // Check specific file if provided
    let fileExists = false;
    let filePath = '';
    
    if (filename) {
      // Check both directories
      const generatedFilePath = join(generatedPath, filename);
      const samplesFilePath = join(samplesPath, filename);
      
      if (existsSync(generatedFilePath)) {
        fileExists = true;
        filePath = generatedFilePath;
      } else if (existsSync(samplesFilePath)) {
        fileExists = true;
        filePath = samplesFilePath;
      }
    }
    
    // Return the debug info
    return NextResponse.json({
      success: true,
      paths: {
        publicPath,
        generatedPath,
        samplesPath
      },
      directoryStatus: {
        publicExists,
        generatedExists,
        samplesExists
      },
      sampleFiles,
      fileCheck: filename ? {
        filename,
        exists: fileExists,
        path: filePath
      } : null
    });
  } catch (error) {
    console.error('Error in audio debug route:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
} 