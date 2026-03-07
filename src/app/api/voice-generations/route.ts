import { NextResponse } from 'next/server';
import { getUserSessionAndRole } from '@/lib/serverAuth';
import { getAudioGenerationsByUserId } from '@/db/audio_generations';
import { getDb } from '@/db/db';

export async function GET() {
  try {
    const { user } = await getUserSessionAndRole();
    
    if (!user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const generations = await getAudioGenerationsByUserId(user.id);
    
    // Ensure generations is always an array
    if (!generations || !Array.isArray(generations)) {
      return NextResponse.json({
        generations: []
      });
    }
    
    const db = await getDb();
    
    // Get voice model information for each generation
    const enhancedGenerations = await Promise.all(
      generations.map(async (gen) => {
        // Get model name - first try by modelId (foreign key), then fallback to voiceId (elevenlabs_voice_id)
        let modelName = 'Unknown Model';
        try {
          // First, try to get model by modelId (which references voice_models.id)
          if (gen.modelId) {
            const stmtById = db.prepare('SELECT model_name FROM voice_models WHERE id = ?');
            const resultById = stmtById.get(gen.modelId);
            
            if (resultById && resultById.model_name) {
              modelName = resultById.model_name;
            } else if (gen.voiceId) {
              // Fallback: try to find by elevenlabs_voice_id
              const stmtByVoiceId = db.prepare('SELECT model_name FROM voice_models WHERE elevenlabs_voice_id = ?');
              const resultByVoiceId = stmtByVoiceId.get(gen.voiceId);
              
              if (resultByVoiceId && resultByVoiceId.model_name) {
                modelName = resultByVoiceId.model_name;
              }
            }
          } else if (gen.voiceId) {
            // If no modelId, try by voiceId directly
            const stmt = db.prepare('SELECT model_name FROM voice_models WHERE elevenlabs_voice_id = ?');
            const result = stmt.get(gen.voiceId);
            
            if (result && result.model_name) {
              modelName = result.model_name;
            }
          }
        } catch (err) {
          console.error(`Error fetching model for generation ${gen.id}:`, err);
        }
        
        return {
          ...gen,
          // Format the date and time for display
          date: new Date(gen.createdAt).toLocaleDateString(),
          time: new Date(gen.createdAt).toLocaleTimeString(),
          modelName
        };
      })
    );
    
    return NextResponse.json({
      generations: enhancedGenerations
    });
  } catch (error) {
    console.error('Error fetching voice generations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
