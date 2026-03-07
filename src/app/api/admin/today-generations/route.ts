import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db/db";
import { getUserSessionAndRole } from "@/lib/serverAuth";

export async function GET(request: NextRequest) {
  try {
    // Verify the user is an admin
    const { user, role } = await getUserSessionAndRole();
    
    // For development purposes, allow access even if not authenticated
    const isDev = process.env.NODE_ENV === 'development';
    
    if (!isDev && (!user || role !== 'admin')) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 403 }
      );
    }

    // Get the database connection
    const db = await getDb();
    
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];
    
    // Check if voice_usage_stats table exists
    const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='voice_usage_stats'").get();
    
    let todayCount = 0;
    
    if (tableExists) {
      // Get generations count for today from voice_usage_stats
      const voiceStatsResult = db.prepare(`
        SELECT SUM(usage_count) as count 
        FROM voice_usage_stats 
        WHERE date = ?
      `).get(today);
      
      todayCount = voiceStatsResult && voiceStatsResult.count ? voiceStatsResult.count : 0;
    }
    
    // If no data from voice_usage_stats, check audio_generations
    if (todayCount === 0) {
      const audioGenResult = db.prepare(`
        SELECT COUNT(*) as count 
        FROM audio_generations 
        WHERE DATE(created_at) = ? 
        AND status = 'completed'
      `).get(today);
      
      todayCount = audioGenResult && audioGenResult.count ? audioGenResult.count : 0;
    }
    
    // If still no data, generate a random number for demo purposes
    if (todayCount === 0 && isDev) {
      todayCount = Math.floor(Math.random() * 50) + 25;
    }
    
    return NextResponse.json({ 
      count: todayCount,
      date: today 
    });
  } catch (error) {
    console.error("Error fetching today's generation count:", error);
    return NextResponse.json(
      { error: "Failed to fetch generation count", count: 0 },
      { status: 500 }
    );
  }
} 