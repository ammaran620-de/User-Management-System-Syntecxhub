import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  Edit, 
  Mail, 
  Phone, 
  User as UserIcon, 
  Calendar, 
  Clock, 
  ShieldCheck,
  Activity
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';
import { User } from '../../types';

import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: user, isLoading, isError } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const res = await api.get(`/users/${id}`);
      return res.data.data as User;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">User Not Found</h2>
        <p className="text-slate-500 mb-6">The user you are trying to view doesn't exist or has been deleted.</p>
        <Link to="/dashboard/users">
          <Button>Back to Users List</Button>
        </Link>
      </div>
    );
  }

  // Avatar initial generator
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getAvatarColor = (name: string) => {
    const colors = ['bg-rose-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-indigo-500', 'bg-pink-500'];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto py-6"
    >
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dashboard/users">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">User Profile</h1>
        </div>
        <Button onClick={() => navigate(`/dashboard/users/edit/${user._id}`)}>
          <Edit className="w-4 h-4 mr-2" /> Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="glass-card overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative"></div>
            <CardContent className="px-6 pb-6 pt-0 relative">
              <div className="flex justify-center -mt-12 mb-4">
                {user.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.firstName} 
                    className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-lg" 
                  />
                ) : (
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl font-bold border-4 border-white dark:border-slate-900 shadow-lg ${getAvatarColor(user.firstName)}`}>
                    {getInitials(user.firstName, user.lastName)}
                  </div>
                )}
              </div>
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{user.firstName} {user.lastName}</h2>
                <p className="text-muted-foreground">{user.username ? `@${user.username}` : 'No username'}</p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                <Badge variant={user.role === 'admin' ? 'default' : user.role === 'moderator' ? 'warning' : 'secondary'} className="capitalize">
                  <ShieldCheck className="w-3 h-3 mr-1" /> {user.role}
                </Badge>
                <Badge variant={user.status === 'active' ? 'success' : 'destructive'} className="capitalize">
                  {user.status}
                </Badge>
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-300 truncate">{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-slate-700 dark:text-slate-300">{user.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-300">
                    Joined {format(new Date(user.createdAt), 'MMM d, yyyy')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Details & Activity */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Account Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">User ID</dt>
                  <dd className="mt-1 text-sm font-mono text-slate-900 dark:text-slate-100">{user._id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Last Login</dt>
                  <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    {user.lastLogin ? format(new Date(user.lastLogin), 'PPp') : 'Never logged in'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">First Name</dt>
                  <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100">{user.firstName}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Last Name</dt>
                  <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100">{user.lastName}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Last Updated</dt>
                  <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100">
                    {user.updatedAt ? format(new Date(user.updatedAt), 'PPp') : format(new Date(user.createdAt), 'PPp')}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Activity Timeline Placeholder */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-500" />
                User Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3 space-y-6 pb-4">
                <div className="relative pl-6">
                  <span className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-white dark:ring-slate-900"></span>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Account Created</h3>
                    <time className="text-xs text-muted-foreground">
                      {format(new Date(user.createdAt), 'MMM d, yyyy h:mm a')}
                    </time>
                  </div>
                  <p className="text-sm text-muted-foreground">User profile was initialized in the system.</p>
                </div>
                
                {user.updatedAt && user.updatedAt !== user.createdAt && (
                  <div className="relative pl-6">
                    <span className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-white dark:ring-slate-900"></span>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Profile Updated</h3>
                      <time className="text-xs text-muted-foreground">
                        {format(new Date(user.updatedAt), 'MMM d, yyyy h:mm a')}
                      </time>
                    </div>
                    <p className="text-sm text-muted-foreground">Account information was modified.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
