import { NextRequest, NextResponse } from 'next/server';
import { getAllVoiceModels, addVoiceModel, updateVoiceModel, deleteVoiceModel } from '@/db/voice_models';
import { deleteAudioSample } from '@/lib/file-upload';
import type { VoiceModel } from '@/lib/types';

// Get all voice models
export async function GET() {
  try {
    const models = await getAllVoiceModels();
    return NextResponse.json({ success: true, models });
  } catch (error) {
    console.error('Error fetching voice models:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch voice models' },
      { status: 500 }
    );
  }
}

// Add a new voice model
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.modelName || !data.elevenLabsVoiceId) {
      return NextResponse.json(
        { success: false, error: 'Model name and ElevenLabs Voice ID are required' },
        { status: 400 }
      );
    }
    
    const modelData: Omit<VoiceModel, 'id'> = {
      modelName: data.modelName,
      description: data.description || '',
      elevenLabsVoiceId: data.elevenLabsVoiceId,
      audioSampleFileName: data.audioSampleFileName
    };
    
    const newModel = await addVoiceModel(modelData);
    
    if (!newModel) {
      return NextResponse.json(
        { success: false, error: 'Failed to add voice model' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      model: newModel
    });
  } catch (error) {
    console.error('Error adding voice model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add voice model' },
      { status: 500 }
    );
  }
}

// Update a voice model
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.id || !data.modelName || !data.elevenLabsVoiceId) {
      return NextResponse.json(
        { success: false, error: 'Model ID, name, and ElevenLabs Voice ID are required' },
        { status: 400 }
      );
    }
    
    const modelData: VoiceModel = {
      id: data.id,
      modelName: data.modelName,
      description: data.description || '',
      elevenLabsVoiceId: data.elevenLabsVoiceId,
      audioSampleFileName: data.audioSampleFileName
    };
    
    const success = await updateVoiceModel(modelData);
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Failed to update voice model' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      model: modelData
    });
  } catch (error) {
    console.error('Error updating voice model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update voice model' },
      { status: 500 }
    );
  }
}

// Delete a voice model
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Model ID is required' },
        { status: 400 }
      );
    }
    
    // Check if model has an audio sample to delete
    const models = await getAllVoiceModels();
    const modelToDelete = models.find(model => model.id === id);
    
    if (modelToDelete?.audioSampleFileName) {
      deleteAudioSample(modelToDelete.audioSampleFileName);
    }
    
    const success = await deleteVoiceModel(id);
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete voice model' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true
    });
  } catch (error) {
    console.error('Error deleting voice model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete voice model' },
      { status: 500 }
    );
  }
} 