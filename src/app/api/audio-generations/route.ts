import { NextRequest, NextResponse } from 'next/server';
import { getAllAudioGenerations, getAudioGenerationsByUserId } from '@/db/audio_generations';
import { getVoiceModelById, getVoiceModelByElevenLabsId } from '@/db/voice_models';
import { getUserById } from '@/db/users';
import { getDb } from '@/db/db';

export async function GET(request: NextRequest) {
  try {
    // Check if we're filtering by user ID
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    // Get audio generations - either for all users (admin) or for a specific user
    const generations = userId 
      ? await getAudioGenerationsByUserId(userId)
      : await getAllAudioGenerations();
    
    // Ensure generations is always an array
    if (!generations || !Array.isArray(generations)) {
      return NextResponse.json([]);
    }
    
    // Process and format the data
    const formattedGenerations = await Promise.all(
      generations.map(async (gen) => {
        // Get voice model details
        let voiceModel = null;
        if (gen.modelId) {
          voiceModel = await getVoiceModelById(gen.modelId);
        }
        
        // If no model found by modelId, try to find by elevenlabs_voice_id
        if (!voiceModel && gen.voiceId) {
          voiceModel = await getVoiceModelByElevenLabsId(gen.voiceId);
        }
        
        // Get user details if not already included
        let username = 'username' in gen ? gen.username : null;
        let employeeName = null;
        
        if (!username) {
          const user = await getUserById(gen.userId);
          if (user) {
            username = user.username;
            employeeName = user.name;
          }
        }
        
        // Format date and time
        const createdDate = new Date(gen.createdAt);
        const dateStr = createdDate.toLocaleDateString();
        const timeStr = createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Build audio URL - only if status is completed and audioFilename exists
        const audioUrl = (gen.status === 'completed' && gen.audioFilename) 
          ? `/api/audio/${gen.audioFilename}` 
          : null;
        
        // Safely format voice model name
        let voiceModelName = 'Unknown Model';
        if (voiceModel?.modelName) {
          voiceModelName = voiceModel.modelName;
        } else if (gen.voiceId) {
          voiceModelName = `Voice ID: ${gen.voiceId.substring(0, 8)}...`;
        }
        
        return {
          id: gen.id,
          userId: gen.userId,
          employeeName: employeeName || username || 'Unknown User',
          username: username || 'unknown',
          voiceModel: voiceModelName,
          voiceId: gen.voiceId,
          modelId: gen.modelId,
          textSnippet: gen.text ? (gen.text.substring(0, 100) + (gen.text.length > 100 ? '...' : '')) : '',
          fullText: gen.text || '',
          date: dateStr,
          time: timeStr,
          timestamp: gen.createdAt,
          status: gen.status,
          audioUrl: audioUrl,
          audioFilename: gen.audioFilename
        };
      })
    );
    
    return NextResponse.json(formattedGenerations);
  } catch (error) {
    console.error('Error fetching audio generations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch audio generations' },
      { status: 500 }
    );
  }
} 