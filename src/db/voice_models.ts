import { getDb } from './db';
import type { VoiceModel } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Get all voice models
export const getAllVoiceModels = async (): Promise<VoiceModel[]> => {
  try {
    const db = await getDb();
    const stmt = db.prepare('SELECT * FROM voice_models ORDER BY created_at DESC');
    const models = stmt.all();
    
    return models.map((model: any) => ({
      id: model.id,
      modelName: model.model_name,
      description: model.description,
      elevenLabsVoiceId: model.elevenlabs_voice_id,
      audioSampleFileName: model.audio_sample_filename,
    }));
  } catch (error) {
    console.error('Error fetching voice models:', error);
    return [];
  }
};

// Get a specific voice model by ID
export const getVoiceModelById = async (id: string): Promise<VoiceModel | null> => {
  try {
    const db = await getDb();
    const stmt = db.prepare('SELECT * FROM voice_models WHERE id = ?');
    const model = stmt.get(id);
    
    if (!model) return null;
    
    return {
      id: model.id,
      modelName: model.model_name,
      description: model.description,
      elevenLabsVoiceId: model.elevenlabs_voice_id,
      audioSampleFileName: model.audio_sample_filename,
    };
  } catch (error) {
    console.error(`Error fetching voice model ${id}:`, error);
    return null;
  }
};

// Get a specific voice model by ElevenLabs voice ID
export const getVoiceModelByElevenLabsId = async (elevenLabsVoiceId: string): Promise<VoiceModel | null> => {
  try {
    const db = await getDb();
    const stmt = db.prepare('SELECT * FROM voice_models WHERE elevenlabs_voice_id = ?');
    const model = stmt.get(elevenLabsVoiceId);
    
    if (!model) return null;
    
    return {
      id: model.id,
      modelName: model.model_name,
      description: model.description,
      elevenLabsVoiceId: model.elevenlabs_voice_id,
      audioSampleFileName: model.audio_sample_filename,
    };
  } catch (error) {
    console.error(`Error fetching voice model by ElevenLabs ID ${elevenLabsVoiceId}:`, error);
    return null;
  }
};

// Add a new voice model
export const addVoiceModel = async (model: Omit<VoiceModel, 'id'>): Promise<VoiceModel | null> => {
  try {
    const db = await getDb();
    const id = `model-${uuidv4()}`;
    
    const stmt = db.prepare(`
      INSERT INTO voice_models (
        id, model_name, description, elevenlabs_voice_id, audio_sample_filename
      ) VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      id,
      model.modelName,
      model.description || null,
      model.elevenLabsVoiceId,
      model.audioSampleFileName || null
    );
    
    if (result.changes > 0) {
      return {
        id,
        ...model
      };
    }
    return null;
  } catch (error) {
    console.error('Error adding voice model:', error);
    return null;
  }
};

// Update an existing voice model
export const updateVoiceModel = async (model: VoiceModel): Promise<boolean> => {
  try {
    const db = await getDb();
    const stmt = db.prepare(`
      UPDATE voice_models SET
        model_name = ?,
        description = ?,
        elevenlabs_voice_id = ?,
        audio_sample_filename = ?
      WHERE id = ?
    `);
    
    const result = stmt.run(
      model.modelName,
      model.description || null,
      model.elevenLabsVoiceId,
      model.audioSampleFileName || null,
      model.id
    );
    
    return result.changes > 0;
  } catch (error) {
    console.error(`Error updating voice model ${model.id}:`, error);
    return false;
  }
};

// Delete a voice model
export const deleteVoiceModel = async (id: string): Promise<boolean> => {
  try {
    const db = await getDb();
    const stmt = db.prepare('DELETE FROM voice_models WHERE id = ?');
    const result = stmt.run(id);
    
    return result.changes > 0;
  } catch (error) {
    console.error(`Error deleting voice model ${id}:`, error);
    return false;
  }
};

export default {
  getAllVoiceModels,
  getVoiceModelById,
  getVoiceModelByElevenLabsId,
  addVoiceModel,
  updateVoiceModel,
  deleteVoiceModel
}; 