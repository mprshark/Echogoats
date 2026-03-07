import { NextRequest, NextResponse } from 'next/server';
import { changeUserPassword, getUserById } from '@/db/users';
import { getUserSessionAndRole } from '@/lib/serverAuth';
import { compare } from 'bcrypt';

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated
    const { user, role } = await getUserSessionAndRole();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { currentPassword, newPassword } = body;
    
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ 
        error: 'Current password and new password are required' 
      }, { status: 400 });
    }
    
    // Get the user with password for verification
    const userWithPassword = await getUserById(user.id);
    
    if (!userWithPassword || !userWithPassword.password) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Verify current password
    const isPasswordValid = await compare(currentPassword, userWithPassword.password);
    
    if (!isPasswordValid) {
      return NextResponse.json({ 
        error: 'Current password is incorrect' 
      }, { status: 400 });
    }
    
    // Change the password
    const success = await changeUserPassword(user.id, newPassword);
    
    if (success) {
      return NextResponse.json({ 
        success: true,
        message: 'Password changed successfully' 
      });
    } else {
      return NextResponse.json({ 
        error: 'Failed to change password' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error changing password:', error);
    return NextResponse.json({ 
      error: 'Failed to change password' 
    }, { status: 500 });
  }
} 