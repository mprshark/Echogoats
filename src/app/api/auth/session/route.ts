import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/db/sessions';
import { getUserById } from '@/db/users';

export async function GET(request: NextRequest) {
  try {
    // Extract the session token from the Authorization header
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ 
        success: false, 
        message: 'No authentication token provided' 
      }, { status: 401 });
    }

    // Extract the token
    const token = authHeader.substring(7);
    
    // Validate the session
    const { valid, session } = await validateSession(token);
    
    if (!valid || !session) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid or expired session' 
      }, { status: 401 });
    }

    // Get the user
    const user = await getUserById(session.userId);
    
    if (!user) {
      return NextResponse.json({ 
        success: false, 
        message: 'User not found' 
      }, { status: 404 });
    }

    // User object without sensitive data
    const safeUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role
    };

    return NextResponse.json({
      success: true,
      user: safeUser
    });
  } catch (error) {
    console.error('Session validation error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'An error occurred while validating session' 
    }, { status: 500 });
  }
} 