import { NextRequest, NextResponse } from 'next/server';
import { resetUserPassword } from '@/db/users';

// POST handler to reset a user's password
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (!body.userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    const result = await resetUserPassword(body.userId);
    
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        newPassword: result.password
      });
    } else {
      return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error resetting password:', error);
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
} 