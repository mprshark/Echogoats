import { NextRequest, NextResponse } from 'next/server';
import { makeUserAdmin } from '@/db/users';

// POST handler to make a user an admin
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    const result = await makeUserAdmin(body.userId);
    
    if (result) {
      return NextResponse.json({ success: true, user: result });
    } else {
      return NextResponse.json({ error: 'Failed to make user an admin' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error making user an admin:', error);
    return NextResponse.json({ error: 'Failed to make user an admin' }, { status: 500 });
  }
} 