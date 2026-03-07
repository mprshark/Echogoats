"use client";

import type { VoiceModel } from './types';

const VOICE_MODELS_KEY = 'echoGoVoiceModels';

// Initialize with some mock data if none exists
const initializeMockModels = () => {
  if (typeof window !== 'undefined' && !localStorage.getItem(VOICE_MODELS_KEY)) {
    const mockModels: VoiceModel[] = [
      { id: 'model-1', modelName: 'Narrator Pro', description: 'A deep, professional male voice for narration.', elevenLabsVoiceId: 'xi_voice_id_1', audioSampleFileName: 'narrator_pro_sample.mp3' },
      { id: 'model-2', modelName: 'Female Newscaster', description: 'Clear and authoritative female voice for news.', elevenLabsVoiceId: 'xi_voice_id_2', audioSampleFileName: 'newscaster_sample.wav' },
      { id: 'model-3', modelName: 'Friendly Assistant', elevenLabsVoiceId: 'xi_voice_id_3', audioSampleFileName: 'assistant_sample.ogg' },
    ];
    localStorage.setItem(VOICE_MODELS_KEY, JSON.stringify(mockModels));
  }
};

if (typeof window !== 'undefined') {
  initializeMockModels();
}


export const getVoiceModels = (): VoiceModel[] => {
  if (typeof window === 'undefined') return [];
  const modelsJson = localStorage.getItem(VOICE_MODELS_KEY);
  return modelsJson ? JSON.parse(modelsJson) : [];
};

export const addVoiceModel = (modelData: Omit<VoiceModel, 'id'>): VoiceModel => {
  if (typeof window === 'undefined') throw new Error("localStorage not available");
  const models = getVoiceModels();
  const newModel: VoiceModel = {
    ...modelData,
    id: `model-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
  };
  models.push(newModel);
  localStorage.setItem(VOICE_MODELS_KEY, JSON.stringify(models));
  return newModel;
};

export const updateVoiceModel = (updatedModel: VoiceModel): VoiceModel | null => {
  if (typeof window === 'undefined') throw new Error("localStorage not available");
  let models = getVoiceModels();
  const modelIndex = models.findIndex(model => model.id === updatedModel.id);
  if (modelIndex === -1) return null;

  models[modelIndex] = updatedModel;
  localStorage.setItem(VOICE_MODELS_KEY, JSON.stringify(models));
  return updatedModel;
};

export const deleteVoiceModel = (modelId: string): boolean => {
  if (typeof window === 'undefined') throw new Error("localStorage not available");
  let models = getVoiceModels();
  const initialLength = models.length;
  models = models.filter(model => model.id !== modelId);
  if (models.length < initialLength) {
    localStorage.setItem(VOICE_MODELS_KEY, JSON.stringify(models));
    return true;
  }
  return false;
};
