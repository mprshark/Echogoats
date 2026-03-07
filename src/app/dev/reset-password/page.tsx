"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, CheckCircle2, XCircle } from "lucide-react";

export default function DevPasswordResetPage() {
  const [username, setUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  
  // Check if we're in development mode
  const isDev = process.env.NODE_ENV === 'development';

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isDev) {
      setResult({
        success: false,
        message: "This tool is only available in development mode"
      });
      return;
    }
    
    if (!username || !newPassword) {
      setResult({
        success: false,
        message: "Username and new password are required"
      });
      return;
    }
    
    try {
      setIsLoading(true);
      setResult(null);
      
      const response = await fetch('/api/users/reset-password-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          newPassword
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setResult({
          success: true,
          message: `Password for ${username} reset successfully to "${newPassword}"`
        });
        setUsername('');
        setNewPassword('');
      } else {
        setResult({
          success: false,
          message: data.error || "Failed to reset password"
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : "An error occurred"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isDev) {
    return (
      <div className="container mx-auto p-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            This utility is only available in development mode.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-6">Development Password Reset Tool</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Reset User Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleReset} className="space-y-4">
            {result && (
              <Alert variant={result.success ? "default" : "destructive"}>
                {result.success 
                  ? <CheckCircle2 className="h-4 w-4" /> 
                  : <XCircle className="h-4 w-4" />
                }
                <AlertDescription>
                  {result.message}
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input 
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input 
                id="newPassword"
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
              />
              <p className="text-xs text-muted-foreground">Password must be at least 8 characters long</p>
            </div>
            
            <Button 
              type="submit" 
              disabled={isLoading || !username || !newPassword}
              className="w-full"
            >
              {isLoading ? "Resetting Password..." : "Reset Password"}
            </Button>

            <div className="text-sm mt-4 p-2 border border-yellow-200 bg-yellow-50 text-yellow-800 rounded">
              <p><strong>How to use:</strong></p>
              <ol className="list-decimal list-inside mt-1">
                <li>Enter the username (like 'employee_user' or 'admin_user')</li>
                <li>Enter a new password (at least 8 characters)</li>
                <li>Click "Reset Password"</li>
                <li>Use the new password to log in or change your password</li>
              </ol>
            </div>
          </form>
        </CardContent>
      </Card>

      <p className="mt-4 text-xs text-center text-muted-foreground">
        This tool is only visible in development mode and bypasses normal password change security.
      </p>
    </div>
  );
} 