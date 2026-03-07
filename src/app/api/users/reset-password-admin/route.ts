import { NextRequest, NextResponse } from 'next/server';
import { changeUserPassword, getUserByUsername } from '@/db/users';
import { getUserSessionAndRole } from '@/lib/serverAuth';

// This is a special admin route to force reset a user's password
// This bypasses the current password check and should only be used by administrators
export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated and is an admin
    const { user, role } = await getUserSessionAndRole();
    
    if (!user || role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 401 });
    }
    
    const body = await request.json();
    const { username, newPassword } = body;
    
    if (!username || !newPassword) {
      return NextResponse.json({ 
        error: 'Username and new password are required' 
      }, { status: 400 });
    }
    
    // Get the user by username
    const targetUser = await getUserByUsername(username);
    
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Change the password without checking the current one
    const success = await changeUserPassword(targetUser.id, newPassword);
    
    if (success) {
      return NextResponse.json({ 
        success: true,
        message: 'Password reset successfully' 
      });
    } else {
      return NextResponse.json({ 
        error: 'Failed to reset password' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error resetting password:', error);
    return NextResponse.json({ 
      error: 'Failed to reset password' 
    }, { status: 500 });
  }
} 