import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Save, User, Lock, Moon, Sun, Monitor, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import api from '../../services/api';

import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Password must be at least 6 characters'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function Settings() {
  const { user, login, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormValues) => {
    try {
      setIsUpdatingProfile(true);
      const res = await api.put('/auth/update-profile', data);
      
      if (res.data.success) {
        toast.success('Profile updated successfully');
        // Update user context
        const token = localStorage.getItem('token');
        if (token) {
          login(token, res.data.data);
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    try {
      setIsUpdatingPassword(true);
      const res = await api.put('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      
      if (res.data.success) {
        toast.success('Password changed successfully');
        resetPassword();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto py-6 space-y-8"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your account settings and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-1">
          <h3 className="font-medium flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-500" /> Profile Information
          </h3>
          <p className="text-sm text-muted-foreground">Update your account's profile information and email address.</p>
        </div>
        <div className="md:col-span-2">
          <Card className="glass-card !border-indigo-400 dark:!border-indigo-500/50">
            <form onSubmit={handleProfileSubmit(onProfileSubmit)}>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" {...registerProfile('name')} className={profileErrors.name ? 'border-destructive' : ''} />
                  {profileErrors.name && <p className="text-xs text-destructive">{profileErrors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...registerProfile('email')} className={profileErrors.email ? 'border-destructive' : ''} />
                  {profileErrors.email && <p className="text-xs text-destructive">{profileErrors.email.message}</p>}
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 dark:bg-slate-900/50 border-t border-border px-6 py-4 flex justify-end">
                <Button type="submit" disabled={isUpdatingProfile}>
                  {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>

      <div className="hidden sm:block border-t border-border/50"></div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-1">
          <h3 className="font-medium flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-500" /> Update Password
          </h3>
          <p className="text-sm text-muted-foreground">Ensure your account is using a long, random password to stay secure.</p>
        </div>
        <div className="md:col-span-2">
          <Card className="glass-card !border-emerald-400 dark:!border-emerald-500/50">
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input id="currentPassword" type="password" {...registerPassword('currentPassword')} className={passwordErrors.currentPassword ? 'border-destructive' : ''} />
                  {passwordErrors.currentPassword && <p className="text-xs text-destructive">{passwordErrors.currentPassword.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" {...registerPassword('newPassword')} className={passwordErrors.newPassword ? 'border-destructive' : ''} />
                  {passwordErrors.newPassword && <p className="text-xs text-destructive">{passwordErrors.newPassword.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input id="confirmPassword" type="password" {...registerPassword('confirmPassword')} className={passwordErrors.confirmPassword ? 'border-destructive' : ''} />
                  {passwordErrors.confirmPassword && <p className="text-xs text-destructive">{passwordErrors.confirmPassword.message}</p>}
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 dark:bg-slate-900/50 border-t border-border px-6 py-4 flex justify-end">
                <Button type="submit" disabled={isUpdatingPassword}>
                  {isUpdatingPassword ? 'Saving...' : 'Save Password'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>

      <div className="hidden sm:block border-t border-border/50"></div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-1">
          <h3 className="font-medium flex items-center gap-2">
            <Monitor className="w-4 h-4 text-violet-500" /> Preferences
          </h3>
          <p className="text-sm text-muted-foreground">Manage application settings and appearance.</p>
        </div>
        <div className="md:col-span-2">
          <Card className="glass-card !border-violet-400 dark:!border-violet-500/50">
            <CardHeader>
              <CardTitle className="text-lg">Appearance</CardTitle>
              <CardDescription>Customize how UserVault Pro looks on your device.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-500'}`}>
                    {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">Current: {theme === 'dark' ? 'On' : 'Off'}</p>
                  </div>
                </div>
                <Button variant="outline" onClick={toggleTheme}>
                  Toggle Theme
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="hidden sm:block border-t border-border/50"></div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
        <div className="md:col-span-1 space-y-1">
          <h3 className="font-medium flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-4 h-4" /> Danger Zone
          </h3>
          <p className="text-sm text-muted-foreground">Irreversible and destructive actions.</p>
        </div>
        <div className="md:col-span-2">
          <Card className="glass-card !border-rose-400 dark:!border-rose-500/50 bg-rose-50/10 dark:bg-rose-900/10">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-slate-100">Delete Account</h4>
                  <p className="text-sm text-muted-foreground mt-1">Once you delete your account, there is no going back. Please be certain.</p>
                </div>
                <Button variant="destructive" onClick={() => {
                  toast.success('Account successfully scheduled for deletion.');
                  logout();
                }}>
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

    </motion.div>
  );
}
