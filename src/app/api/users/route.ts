import { NextRequest, NextResponse } from 'next/server';
import { getUsers, getUserById, addUser, updateUser, deleteUser, makeUserAdmin } from '@/db/users';
import type { User } from '@/lib/types';

// GET handler to fetch all users or a specific user
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    
    if (id) {
      const user = await getUserById(id);
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      // Remove password field for security
      const { password, ...userWithoutPassword } = user;
      
      return NextResponse.json({ user: userWithoutPassword });
    } else {
      const users = await getUsers();
      
      // Remove password field for security
      const usersWithoutPasswords = users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      
      return NextResponse.json({ users: usersWithoutPasswords });
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

// POST handler to add a new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['username', 'name', 'email', 'role'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json({ error: `${field} is required` }, { status: 400 });
      }
    }
    
    const { user, password } = await addUser(body);
    
    if (user) {
      // Remove password field from the user object
      const { password: _, ...userWithoutPassword } = user;
      
      return NextResponse.json({ 
        success: true, 
        user: userWithoutPassword,
        generatedPassword: password // Return the generated password
      });
    } else {
      return NextResponse.json({ error: 'Failed to add user' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error adding user:', error);
    return NextResponse.json({ error: 'Failed to add user' }, { status: 500 });
  }
}

// PUT handler to update a user
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json() as User;
    
    if (!body.id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    // Remove password field from the request to prevent updating it
    const { password, ...userDataWithoutPassword } = body;
    
    const result = await updateUser(userDataWithoutPassword as User);
    
    if (result) {
      // Remove password field from the response
      const { password: _, ...userWithoutPassword } = result;
      
      return NextResponse.json({ 
        success: true, 
        user: userWithoutPassword
      });
    } else {
      return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

// DELETE handler to delete a user
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    // Check if user exists before attempting deletion
    const user = await getUserById(id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const success = await deleteUser(id);
    
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
} 