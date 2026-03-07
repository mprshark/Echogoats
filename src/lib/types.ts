export type UserRole = 'admin' | 'employee';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  telegramId?: string;
  password?: string;
  role: UserRole;
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: string; // ISO date string
  totalAudioGenerated?: number;
}

export interface VoiceModel {
  id: string;
  modelName: string;
  description?: string;
  elevenLabsVoiceId: string;
  audioSampleFileName?: string; // Store file name, not actual file in localStorage
  // In a real app, audioSampleUrl would point to a stored file
}
