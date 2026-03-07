import { NextRequest, NextResponse } from 'next/server';
import { getUserByIdentifier } from '@/db/users';
import { createSession } from '@/db/sessions';
import { compare } from 'bcrypt';
import { updateUserLastLogin } from '@/db/users';

export async function POST(request: NextRequest) {
  try {
    const { identifier, password } = await request.json();
    
    if (!identifier || !password) {
      return NextResponse.json({ 
        success: false, 
        message: 'Email/username and password are required' 
      }, { status: 400 });
    }

    // Find user by username or email
    const user = await getUserByIdentifier(identifier);
    
    if (!user || !user.password) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid credentials' 
      }, { status: 401 });
    }

    // If user is not active, don't allow login
    if (user.status !== 'active') {
      return NextResponse.json({ 
        success: false, 
        message: 'Account is inactive or suspended' 
      }, { status: 403 });
    }

    // Verify password
    const isPasswordValid = await compare(password, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid credentials' 
      }, { status: 401 });
    }

    // Update last login timestamp
    await updateUserLastLogin(user.id);

    // Create a session
    const session = await createSession(user.id, {
      ipAddress: request.headers.get('x-forwarded-for') || request.ip,
      userAgent: request.headers.get('user-agent')
    });

    if (!session) {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create session' 
      }, { status: 500 });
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
      message: 'Login successful',
      user: safeUser,
      token: session.token
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'An error occurred during login' 
    }, { status: 500 });
  }
} 