/**
 * Retrieve user information using the session token from localStorage
 * 
 * This function retrieves the echoGoSessionToken from localStorage,
 * sends it to the API to fetch the associated user information,
 * and returns the user details.
 */
export async function getUserInfoFromToken() {
  try {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') {
      throw new Error('This function can only be used in browser environment');
    }
    
    // Get the token from localStorage
    const token = localStorage.getItem('echoGoSessionToken');
    
    if (!token) {
      throw new Error('No session token found in localStorage');
    }
    
    // Call the API to get user information
    const response = await fetch('/api/user-info', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });
    
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to retrieve user information');
    }
    
    return data.user;
  } catch (error) {
    console.error('Error retrieving user information:', error);
    throw error;
  }
}

/**
 * Retrieve user's telegram ID using the session token from localStorage
 * 
 * This is a convenience function that calls getUserInfoFromToken
 * and extracts just the telegramId field.
 */
export async function getUserTelegramId() {
  const user = await getUserInfoFromToken();
  return user.telegramId;
} 