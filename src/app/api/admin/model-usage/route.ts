import { NextRequest, NextResponse } from "next/server";
import { getModelDailyUsage } from "@/db/audio_generations";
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

    // Get model usage data
    const modelUsageData = await getModelDailyUsage();
    
    return NextResponse.json({ data: modelUsageData });
  } catch (error) {
    console.error("Error fetching model usage data:", error);
    return NextResponse.json(
      { error: "Failed to fetch model usage data" },
      { status: 500 }
    );
  }
} 