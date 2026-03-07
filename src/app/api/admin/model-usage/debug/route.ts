import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db/db";

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    
    // Check audio_generations table
    const audioGenerationsCount = db.prepare('SELECT COUNT(*) as count FROM audio_generations').get();
    
    // Check voice_models table
    const voiceModelsCount = db.prepare('SELECT COUNT(*) as count FROM voice_models').get();
    
    // Get a sample of voice models
    const voiceModels = db.prepare('SELECT id, model_name FROM voice_models LIMIT 5').all();
    
    // Get a sample of audio generations
    const audioGenerations = db.prepare(`
      SELECT 
        ag.id, 
        ag.model_id, 
        vm.model_name,
        DATE(ag.created_at) as date
      FROM audio_generations ag
      LEFT JOIN voice_models vm ON ag.model_id = vm.id
      LIMIT 5
    `).all();
    
    return NextResponse.json({
      audioGenerationsCount,
      voiceModelsCount,
      voiceModels,
      audioGenerations,
      message: "Debug information retrieved successfully"
    });
  } catch (error) {
    console.error("Error retrieving debug information:", error);
    return NextResponse.json(
      { error: "Failed to retrieve debug information", details: error },
      { status: 500 }
    );
  }
} 