import { NextRequest, NextResponse } from 'next/server';
import { deleteSessionByToken } from '@/db/sessions';

export async function POST(request: NextRequest) {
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
    
    // Delete the session
    const deleted = await deleteSessionByToken(token);

    return NextResponse.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'An error occurred during logout' 
    }, { status: 500 });
  }
} 