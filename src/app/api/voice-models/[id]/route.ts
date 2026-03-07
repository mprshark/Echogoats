import { NextRequest, NextResponse } from 'next/server';
import { getVoiceModelById } from '@/db/voice_models';

export async function GET(
  request: NextRequest, 
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Model ID is required' },
        { status: 400 }
      );
    }
    
    const model = await getVoiceModelById(id);
    
    if (!model) {
      return NextResponse.json(
        { success: false, error: 'Voice model not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      id: model.id,
      modelName: model.modelName,
      description: model.description,
      elevenLabsVoiceId: model.elevenLabsVoiceId,
      audioSampleFileName: model.audioSampleFileName
    });
  } catch (error) {
    console.error('Error fetching voice model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch voice model' },
      { status: 500 }
    );
  }
} 