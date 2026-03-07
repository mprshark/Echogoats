import { NextRequest, NextResponse } from "next/server";
import { getVoiceUsageStats } from "@/db/audio_generations";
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

    // Get voice usage statistics
    const voiceUsageData = await getVoiceUsageStats();
    
    return NextResponse.json({ data: voiceUsageData });
  } catch (error) {
    console.error("Error fetching voice usage statistics:", error);
    return NextResponse.json(
      { error: "Failed to fetch voice usage statistics" },
      { status: 500 }
    );
  }
} 