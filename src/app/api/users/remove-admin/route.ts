import { NextRequest, NextResponse } from 'next/server';
import { removeAdminPrivileges } from '@/db/users';

// POST handler to remove admin privileges from a user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    const result = await removeAdminPrivileges(body.userId);
    
    if (result) {
      return NextResponse.json({ success: true, user: result });
    } else {
      return NextResponse.json({ error: 'Failed to remove admin privileges from user' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error removing admin privileges:', error);
    return NextResponse.json({ error: 'Failed to remove admin privileges from user' }, { status: 500 });
  }
} 