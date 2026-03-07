"use client";

import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Edit2, Trash2, MoreHorizontal, KeyRound, UserCog, Loader2, Copy, Check, Volume2 } from 'lucide-react';
import type { User, UserRole } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow, format, formatInTimeZone } from 'date-fns-tz';
import { enUS } from 'date-fns/locale';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

type UserFormData = Omit<User, 'id' | 'lastLogin' | 'status'>;

const initialFormData: UserFormData = {
  username: '',
  name: '',
  email: '',
  telegramId: '',
  role: 'employee',
};

type ConfirmDialogState = {
  isOpen: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  userId?: string;
  userName?: string;
};

export default function ManageUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [formData, setFormData] = useState<UserFormData>(initialFormData);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Fetch users from the API
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch users",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (value: UserRole) => {
    setFormData(prev => ({ ...prev, role: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingUser) {
        // Update existing user
        const response = await fetch('/api/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...editingUser,
            ...formData
          })
        });
        
        if (response.ok) {
          toast({ title: "User Updated", description: `${formData.name} has been updated.` });
          await fetchUsers();
          resetFormAndDialog();
        } else {
          const data = await response.json();
          throw new Error(data.error || 'Failed to update user');
        }
      } else {
        // Add new user
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const data = await response.json();
          
          if (data.generatedPassword) {
            setGeneratedPassword(data.generatedPassword);
            setIsPasswordDialogOpen(true);
          }
          
          toast({ title: "User Added", description: `${formData.name} has been added.` });
          await fetchUsers();
          resetFormAndDialog();
        } else {
          const data = await response.json();
          throw new Error(data.error || 'Failed to add user');
        }
      }
    } catch (error) {
      console.error("Error saving user:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save user",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      name: user.name,
      email: user.email,
      telegramId: user.telegramId || '',
      role: user.role,
    });
    setIsUserDialogOpen(true);
  };

  const confirmDelete = (userId: string, userName: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "Confirm Delete",
      description: `Are you sure you want to delete ${userName}? This action cannot be undone.`,
      onConfirm: () => handleDelete(userId, userName),
      userId,
      userName
    });
  };

  const handleDelete = async (userId: string, userName: string) => {
    try {
      const response = await fetch(`/api/users?id=${userId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        toast({ title: "User Deleted", description: `User ${userName} has been deleted.` });
        await fetchUsers();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete user');
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete user",
        variant: "destructive"
      });
    }
  };

  const confirmResetPassword = (userId: string, userName: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "Confirm Password Reset",
      description: `Are you sure you want to reset the password for ${userName}?`,
      onConfirm: () => handleResetPassword(userId, userName),
      userId,
      userName
    });
  };

  const handleResetPassword = async (userId: string, userName: string) => {
    try {
      const response = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.newPassword) {
          setGeneratedPassword(data.newPassword);
          setIsPasswordDialogOpen(true);
        }
        
        toast({ title: "Password Reset", description: `Password for ${userName} has been reset.` });
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to reset password');
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to reset password",
        variant: "destructive"
      });
    }
  };

  const confirmMakeAdmin = (userId: string, userName: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "Confirm Role Change",
      description: `Are you sure you want to make ${userName} an admin? This will grant them full access to the system.`,
      onConfirm: () => handleMakeAdmin(userId, userName),
      userId,
      userName
    });
  };

  const handleMakeAdmin = async (userId: string, userName: string) => {
    try {
      const response = await fetch('/api/users/make-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        toast({ title: "Role Updated", description: `${userName} is now an admin.` });
        await fetchUsers();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to make user an admin');
      }
    } catch (error) {
      console.error("Error making user an admin:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to make user an admin",
        variant: "destructive"
      });
    }
  };
  
  const confirmRemoveAdmin = (userId: string, userName: string) => {
    setConfirmDialog({
      isOpen: true,
      title: "Confirm Role Change",
      description: `Are you sure you want to remove admin privileges from ${userName}? This will change their role to employee.`,
      onConfirm: () => handleRemoveAdmin(userId, userName),
      userId,
      userName
    });
  };

  const handleRemoveAdmin = async (userId: string, userName: string) => {
    try {
      const response = await fetch('/api/users/remove-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        toast({ title: "Role Updated", description: `${userName} is now an employee.` });
        await fetchUsers();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to remove admin privileges');
      }
    } catch (error) {
      console.error("Error removing admin privileges:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove admin privileges",
        variant: "destructive"
      });
    }
  };
  
  const resetFormAndDialog = () => {
    setFormData(initialFormData);
    setEditingUser(null);
    setIsUserDialogOpen(false);
  };

  const copyPassword = () => {
    if (generatedPassword) {
      navigator.clipboard.writeText(generatedPassword);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold text-foreground">Manage Users</h1>
        <Dialog open={isUserDialogOpen} onOpenChange={(open) => { if(!open) resetFormAndDialog(); else setIsUserDialogOpen(true);}}>
          <DialogTrigger asChild>
            <Button className="font-body" onClick={() => setIsUserDialogOpen(true)}>
              <PlusCircle className="mr-2 h-5 w-5" /> Add New User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-headline text-2xl">{editingUser ? "Edit" : "Add New"} User</DialogTitle>
              <DialogDescription className="font-body">
                {editingUser ? "Update user details." : "Fill in the details for the new user. A password will be generated automatically."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div><Label htmlFor="username">Username</Label><Input id="username" name="username" value={formData.username} onChange={handleInputChange} required /></div>
              <div><Label htmlFor="name">Name</Label><Input id="name" name="name" value={formData.name} onChange={handleInputChange} required /></div>
              <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} required /></div>
              <div><Label htmlFor="telegramId">Telegram ID (Optional)</Label><Input id="telegramId" name="telegramId" value={formData.telegramId} onChange={handleInputChange} /></div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Select name="role" value={formData.role} onValueChange={handleRoleChange}>
                  <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                 <DialogClose asChild><Button type="button" variant="outline" onClick={resetFormAndDialog}>Cancel</Button></DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                 {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (editingUser ? 'Update User' : 'Add User')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Generated Password Dialog */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline text-xl">Generated Password</DialogTitle>
            <DialogDescription className="font-body">
              Copy this password and share it with the user. The password cannot be recovered once this dialog is closed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center space-x-2 bg-muted p-3 rounded-md">
            <code className="flex-1 text-sm font-mono overflow-x-auto p-1">{generatedPassword}</code>
            <Button
              size="sm"
              variant="outline"
              onClick={copyPassword}
              className="flex items-center"
            >
              {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span className="ml-2">{isCopied ? 'Copied' : 'Copy'}</span>
            </Button>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsPasswordDialogOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
        onConfirm={() => {
          confirmDialog.onConfirm();
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }}
        title={confirmDialog.title}
        description={confirmDialog.description}
      />

      <Card className="shadow-lg">
        <CardHeader><CardTitle className="font-headline text-xl">User List</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : users.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead><TableHead>Name</TableHead><TableHead>Email</TableHead>
                  <TableHead>Role</TableHead><TableHead>Audio Count</TableHead><TableHead>Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell>{user.name}</TableCell><TableCell>{user.email}</TableCell>
                    <TableCell><Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge></TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Volume2 className="mr-1 h-4 w-4 text-muted-foreground" />
                        <span>{user.totalAudioGenerated || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {user.lastLogin ? (
                        <div className="flex flex-col">
                          <span className="text-xs text-muted-foreground">
                            {formatInTimeZone(new Date(user.lastLogin), 'America/New_York', 'MMM d, yyyy', { locale: enUS })}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatInTimeZone(new Date(user.lastLogin), 'America/New_York', 'h:mm a z', { locale: enUS })}
                          </span>
                        </div>
                      ) : 'Never'}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(user)}><Edit2 className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => confirmResetPassword(user.id, user.name)}><KeyRound className="mr-2 h-4 w-4" />Reset Password</DropdownMenuItem>
                          {user.role !== 'admin' && <DropdownMenuItem onClick={() => confirmMakeAdmin(user.id, user.name)}><UserCog className="mr-2 h-4 w-4" />Make Admin</DropdownMenuItem>}
                          {user.role === 'admin' && <DropdownMenuItem onClick={() => confirmRemoveAdmin(user.id, user.name)}><UserCog className="mr-2 h-4 w-4" />Remove Admin</DropdownMenuItem>}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => confirmDelete(user.id, user.name)} className="text-destructive focus:text-destructive focus:bg-destructive/10"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="font-body text-muted-foreground text-center py-8">No users found. Add one to get started!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
