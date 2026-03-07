import { NextRequest, NextResponse } from 'next/server';
import { getUserSessionAndRole } from '@/lib/serverAuth';
import { getUserById } from '@/db/users';
import { getAudioGenerationsByUserId } from '@/db/audio_generations';

export async function GET(req: NextRequest) {
  try {
    // Get the user session
    const { user } = await getUserSessionAndRole();
    
    if (!user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get the user data
    const userData = await getUserById(user.id);
    
    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get audio generations count for quota
    const generations = await getAudioGenerationsByUserId(user.id);
    
    // Ensure generations is always an array
    const generationsArray = Array.isArray(generations) ? generations : [];
    
    // Calculate quota (this would typically come from a subscription system)
    // For now, we'll simulate the quota with a default limit
    const maxGenerations = 100; // Default quota limit
    const quota = {
      used: generationsArray.length,
      total: maxGenerations,
      percentage: generationsArray.length > 0 ? ((generationsArray.length / maxGenerations) * 100) : 0
    };

    return NextResponse.json({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      username: userData.username,
      role: userData.role,
      quota,
      lastLogin: userData.lastLogin
    });
  } catch (error) {
    console.error('Error fetching user info:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 