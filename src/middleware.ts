import { NextRequest, NextResponse } from 'next/server';

// API paths that require authentication
const PROTECTED_API_PATHS = [
  '/api/users',
  '/api/voice-models'
];

// Paths that don't require authentication
const PUBLIC_PATHS = [
  '/api/auth/login',
  '/login',
  '/register',
  '/'
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if path is a protected API path
  const isProtectedApi = PROTECTED_API_PATHS.some(path => pathname.startsWith(path));
  
  // Check if path is a public path
  const isPublicPath = PUBLIC_PATHS.some(path => pathname === path || pathname.startsWith(path));
  
  // If it's not a protected API or is a public path, continue
  if (!isProtectedApi || isPublicPath) {
    return NextResponse.next();
  }
  
  // Extract the session token from the Authorization header
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ 
      success: false, 
      message: 'Authentication required' 
    }, { status: 401 });
  }
  
  // Extract the token
  const token = authHeader.substring(7);
  
  // For middleware, we'll perform a simple token validation check
  // without relying on server-only database access
  if (!token || token.length < 56) {
    return NextResponse.json({ 
      success: false, 
      message: 'Invalid or expired session' 
    }, { status: 401 });
  }
  
  // Continue to the API route, where more thorough validation will happen
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all API routes except auth
    '/api/:path*'
  ]
}; 