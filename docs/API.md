## API Documentation: Echo by Goats Backend

This document outlines the RESTful API endpoints and key backend functions for the Echo by Goats platform. The API is built using Next.js API Routes and interacts with a SQLite database.

### Authentication & Authorization

Most API endpoints require authentication via a Bearer token in the `Authorization` header. Admin-specific endpoints also enforce role-based access control.

**Header:** `Authorization: Bearer <session_token>`

---

### 1. Authentication Endpoints (`/api/auth`)

#### `POST /api/auth/login`
*   **Description**: Authenticates a user with their identifier (username or email) and password, creating a new session token upon success.
*   **Authentication**: None (public endpoint).
*   **Request Body**: `application/json`
    ```json
    {
      "identifier": "string", // username or email
      "password": "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: Login successful.
        ```json
        {
          "success": true,
          "message": "Login successful",
          "user": {
            "id": "string",
            "username": "string",
            "email": "string",
            "role": "admin" | "employee",
            "status": "active" | "inactive" | "suspended"
          },
          "token": "string" // Session token
        }
        ```
    *   `400 Bad Request`: Missing identifier or password.
    *   `401 Unauthorized`: Invalid credentials or inactive account.
    *   `500 Internal Server Error`: Server-side error.

#### `POST /api/auth/logout`
*   **Description**: Invalidates the current user session token.
*   **Authentication**: Required (Bearer token).
*   **Request Body**: None.
*   **Responses**:
    *   `200 OK`: Logout successful.
        ```json
        {
          "success": true,
          "message": "Logout successful"
        }
        ```
    *   `401 Unauthorized`: No or invalid token provided.
    *   `500 Internal Server Error`: Server-side error.

#### `GET /api/auth/session`
*   **Description**: Validates the provided session token and returns the associated user information.
*   **Authentication**: Required (Bearer token).
*   **Query Parameters**: None.
*   **Responses**:
    *   `200 OK`: Session is valid.
        ```json
        {
          "success": true,
          "user": {
            "id": "string",
            "username": "string",
            "name": "string",
            "email": "string",
            "role": "admin" | "employee",
            "status": "active" | "inactive" | "suspended",
            "lastLogin": "ISOString"
          }
        }
        ```
    *   `401 Unauthorized`: No or invalid token provided, or session expired.
    *   `404 Not Found`: User associated with session not found.
    *   `500 Internal Server Error`: Server-side error.

---

### 2. User Management Endpoints (`/api/users`)

#### `GET /api/users`
*   **Description**: Retrieves a list of all users or a specific user by ID.
*   **Authentication**: Required (Bearer token).
*   **Query Parameters**:
    *   `id` (optional, string): The ID of a specific user to retrieve.
*   **Responses**:
    *   `200 OK`: Returns user data (password field is omitted).
        ```json
        // If no 'id' query param
        {
          "users": [
            { "id": "string", "username": "string", "email": "string", "name": "string", "role": "string", "status": "string" },
            // ... more users
          ]
        }
        // If 'id' query param is provided
        {
          "user": { "id": "string", "username": "string", "email": "string", "name": "string", "role": "string", "status": "string" }
        }
        ```
    *   `401 Unauthorized`: No or invalid token.
    *   `404 Not Found`: User not found (if `id` is provided).
    *   `500 Internal Server Error`: Server-side error.

#### `POST /api/users`
*   **Description**: Adds a new user to the system.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "username": "string",
      "email": "string",
      "password": "string",
      "name": "string",
      "role": "admin" | "employee",
      "status": "active" | "inactive" | "suspended"
    }
    ```
*   **Responses**:
    *   `201 Created`: User successfully added.
        ```json
        {
          "success": true,
          "user": { "id": "string", "username": "string", "email": "string", "name": "string", "role": "string", "status": "string" }
        }
        ```
    *   `400 Bad Request`: Missing required fields or invalid data.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `500 Internal Server Error`: Server-side error.

#### `PUT /api/users`
*   **Description**: Updates an existing user's information.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "id": "string",
      "username"?: "string",
      "email"?: "string",
      "name"?: "string",
      "role"?: "admin" | "employee",
      "status"?: "active" | "inactive" | "suspended",
      "telegramId"?: "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: User successfully updated.
        ```json
        {
          "success": true,
          "user": { "id": "string", ...updated_fields }
        }
        ```
    *   `400 Bad Request`: Missing user ID or invalid data.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `404 Not Found`: User not found.
    *   `500 Internal Server Error`: Server-side error.

#### `DELETE /api/users`
*   **Description**: Deletes a user from the system.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "id": "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: User successfully deleted.
        ```json
        {
          "success": true,
          "message": "User deleted successfully"
        }
        ```
    *   `400 Bad Request`: Missing user ID.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `404 Not Found`: User not found.
    *   `500 Internal Server Error`: Server-side error.

#### `POST /api/users/make-admin`
*   **Description**: Grants admin privileges to a specified user.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "userId": "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: User role updated to admin.
        ```json
        {
          "success": true,
          "user": { "id": "string", "role": "admin", ... }
        }
        ```
    *   `400 Bad Request`: Missing user ID.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `500 Internal Server Error`: Server-side error.

#### `POST /api/users/remove-admin`
*   **Description**: Revokes admin privileges from a specified user.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "userId": "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: User role updated (admin privileges removed).
        ```json
        {
          "success": true,
          "user": { "id": "string", "role": "employee", ... }
        }
        ```
    *   `400 Bad Request`: Missing user ID.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `500 Internal Server Error`: Server-side error.

#### `POST /api/users/reset-password`
*   **Description**: Resets a user's password and returns the new generated password. This is intended for development/debug purposes or internal tools, not for user-facing password resets.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "userId": "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: Password reset successful.
        ```json
        {
          "success": true,
          "newPassword": "string"
        }
        ```
    *   `400 Bad Request`: Missing user ID.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `500 Internal Server Error`: Server-side error.

#### `POST /api/users/reset-password-admin`
*   **Description**: Allows an admin to force-reset another user's password to a specified new password, bypassing the current password check.
*   **Authentication**: Required (Bearer token, Admin role).
*   **Request Body**: `application/json`
    ```json
    {
      "username": "string",
      "newPassword": "string"
    }
    ```
*   **Responses**:
    *   `200 OK`: Password reset successful.
        ```json
        {
          "success": true,
          "message": "Password for user 'username' reset successfully."
        }
        ```
    *   `400 Bad Request`: Missing username or new password.
    *   `401 Unauthorized`: No or invalid token.
    *   `403 Forbidden`: User is not an admin.
    *   `404 Not Found`: