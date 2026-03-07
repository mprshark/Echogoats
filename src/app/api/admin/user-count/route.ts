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
    
    // Get the total user count
    const result = db.prepare('SELECT COUNT(*) as count FROM users').get();
    const userCount = result ? result.count : 0;
    
    return NextResponse.json({ count: userCount });
  } catch (error) {
    console.error("Error fetching user count:", error);
    return NextResponse.json(
      { error: "Failed to fetch user count", count: 0 },
      { status: 500 }
    );
  }
} 