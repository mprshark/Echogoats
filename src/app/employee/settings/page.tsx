"use client";

import { useState, useEffect, FormEvent } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCircle, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ShieldQuestion } from "lucide-react";
import { getSessionToken } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ContentLoader } from "@/components/ui/content-loader";
import { Skeleton } from "@/components/ui/skeleton";

export default function EmployeeSettingsPage() {
  const { toast } = useToast();
  const [user, setUser] = useState({
    name: "",
    email: "",
    username: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [responseDebug, setResponseDebug] = useState<string | null>(null);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [debugMode, setDebugMode] = useState(false);

  useEffect(() => {
    async function fetchUserProfile() {
      try {
        setIsLoading(true);
        const token = getSessionToken();
        
        if (!token) {
          throw new Error('No session token found');
        }

        const response = await fetch('/api/user-info', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch user data');
        }

        const data = await response.json();
        setUser({
          name: data.name,
          email: data.email,
          username: data.username || "",
        });
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUserProfile();
  }, []);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
    
    // Clear any previous error/success when user starts typing again
    setPasswordError(null);
    setPasswordSuccess(null);
    // Hide the forgot help when user starts typing
    setShowForgotHelp(false);
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    setResponseDebug(null);
    setShowForgotHelp(false);
    
    // Validate passwords
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long");
      return;
    }

    try {
      setIsChangingPassword(true);
      const token = getSessionToken();
      
      if (!token) {
        throw new Error('No session token found');
      }

      const response = await fetch('/api/users/change-password', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        // Handle specific error codes more gracefully
        if (data.error === 'Current password is incorrect') {
          setPasswordError("The current password you entered is incorrect");
          setShowForgotHelp(true);
        } else {
          throw new Error(data.error || 'Failed to change password');
        }
        return;
      }

      setPasswordSuccess("Password changed successfully");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      
      toast({
        title: "Password Updated",
        description: "Your password has been changed successfully.",
      });
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Failed to change password');
      
      toast({
        variant: "destructive",
        title: "Error",
        description: "There was a problem changing your password",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Toggle debug mode with keyboard shortcut (Ctrl+Shift+D)
  useEffect(() => {
    // Only enable in development environment
    if (process.env.NODE_ENV === 'development') {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
          setDebugMode(prev => !prev);
        }
      };
      
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, []);

  // Profile skeleton loader
  const profileSkeleton = (
    <Card className="shadow-lg overflow-hidden relative">
      <div className="absolute inset-0 skeleton-pulse" />
      <CardHeader className="relative">
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="relative space-y-6">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      </CardContent>
    </Card>
  );

  // Security skeleton loader
  const securitySkeleton = (
    <Card className="shadow-lg overflow-hidden relative">
      <div className="absolute inset-0 skeleton-pulse" />
      <CardHeader className="relative">
        <Skeleton className="h-7 w-32 mb-2" />
        <Skeleton className="h-4 w-72" />
      </CardHeader>
      <CardContent className="relative space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-3 w-48" />
        </div>
        
        <div className="space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-10 w-full" />
        </div>
        
        <Skeleton className="h-10 w-36" />
      </CardContent>
    </Card>
  );

  // Combined skeleton for entire page
  const settingsSkeleton = (
    <div className="space-y-6">
      <Skeleton className="h-9 w-56" />
      {profileSkeleton}
      {securitySkeleton}
    </div>
  );

  // Content for when data is loaded
  const settingsContent = (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold text-foreground">Account Settings</h1>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <UserCircle className="mr-2 h-6 w-6 text-primary" />
            Profile Information
          </CardTitle>
          <CardDescription className="font-body">View your account details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center space-x-4">
            <Avatar className="h-20 w-20 bg-primary/10">
              <AvatarFallback className="text-xl font-semibold text-primary">
                {user.name 
                  ? user.name.split(' ').map(n => n[0]).join('').toUpperCase()
                  : '...'
                }
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold font-body">{user.name}</h3>
              <p className="text-sm text-muted-foreground font-body">{user.email}</p>
              {user.username && (
                <p className="text-xs text-muted-foreground font-body">@{user.username}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fullName" className="font-body">Full Name</Label>
            <Input id="fullName" defaultValue={user.name} className="font-body" disabled />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="font-body">Email Address</Label>
            <Input id="email" type="email" defaultValue={user.email} className="font-body" disabled />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <Lock className="mr-2 h-6 w-6 text-primary" />
            Security
          </CardTitle>
          <CardDescription className="font-body">Update your password to keep your account secure.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {passwordError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{passwordError}</AlertDescription>
            </Alert>
          )}
          
          {showForgotHelp && (
            <Alert variant="default" className="bg-blue-50 text-blue-800 border-blue-200">
              <ShieldQuestion className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-700">
                <p className="font-medium mb-1">Forgot your password?</p>
                <p>Please contact your administrator to reset your password.</p>
              </AlertDescription>
            </Alert>
          )}
          
          {passwordSuccess && (
            <Alert variant="default" className="bg-green-50 text-green-800 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">{passwordSuccess}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword" className="font-body">Current Password</Label>
              <div className="relative">
                <Input 
                  id="currentPassword"
                  name="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Enter current password" 
                  className="font-body pr-10"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  required
                />
                <button 
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword" className="font-body">New Password</Label>
              <div className="relative">
                <Input 
                  id="newPassword"
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter new password" 
                  className="font-body pr-10"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  required
                  minLength={8}
                />
                <button 
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Password must be at least 8 characters long</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="font-body">Confirm New Password</Label>
              <Input 
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm new password" 
                className="font-body"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            
            <Button 
              type="submit" 
              className="font-body"
              disabled={isChangingPassword}
            >
              {isChangingPassword ? "Changing Password..." : "Change Password"}
            </Button>
          </form>
          
          {/* Debug information (only shown if debug mode is enabled) */}
          {process.env.NODE_ENV === 'development' && debugMode && responseDebug && (
            <div className="mt-6 p-4 bg-gray-100 border border-gray-300 rounded-md">
              <h3 className="text-sm font-semibold mb-2">Debug Response:</h3>
              <pre className="text-xs overflow-auto max-h-40">{responseDebug}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <ContentLoader 
      isLoading={isLoading} 
      skeleton={settingsSkeleton}
    >
      {settingsContent}
    </ContentLoader>
  );
}
