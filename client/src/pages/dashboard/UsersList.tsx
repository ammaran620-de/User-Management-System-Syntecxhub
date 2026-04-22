import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../services/api';
import { User } from '../../types';

import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

// Hook for debouncing search
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function UsersList() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const debouncedSearch = useDebounce(search, 300);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['users', page, limit, debouncedSearch, roleFilter, statusFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy,
        sortOrder,
      });
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await api.get(`/users?${params.toString()}`);
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/users/${id}`);
    },
    onSuccess: () => {
      toast.success('User deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      setSelectedUsers(prev => prev.filter(uid => uid !== userToDelete?._id));
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await api.delete('/users/bulk-delete', { data: { ids } });
    },
    onSuccess: () => {
      toast.success(`${selectedUsers.length} users deleted successfully`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setSelectedUsers([]);
      setIsDeleteModalOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete users');
    },
  });

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked && data?.data) {
      setSelectedUsers(data.data.map((u: User) => u._id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedUsers.includes(id)) {
      setSelectedUsers(selectedUsers.filter(uId => uId !== id));
    } else {
      setSelectedUsers([...selectedUsers, id]);
    }
  };

  const confirmDelete = (user: User | null = null) => {
    if (user) {
      setUserToDelete(user);
    } else {
      setUserToDelete(null); // Indicates bulk delete
    }
    setIsDeleteModalOpen(true);
  };

  const executeDelete = () => {
    if (userToDelete) {
      deleteMutation.mutate(userToDelete._id);
    } else if (selectedUsers.length > 0) {
      bulkDeleteMutation.mutate(selectedUsers);
    }
  };

  const exportToCSV = () => {
    if (!data?.data) return;
    
    // Create CSV content
    const headers = ['First Name', 'Last Name', 'Email', 'Role', 'Status', 'Joined Date'];
    const rows = data.data.map((u: User) => [
      u.firstName,
      u.lastName,
      u.email,
      u.role,
      u.status,
      format(new Date(u.createdAt), 'yyyy-MM-dd')
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: string[]) => row.join(','))
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `uservault_users_${format(new Date(), 'yyyyMMdd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Exported to CSV');
  };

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
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-1 items-center gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              className="pl-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1); // Reset page on search
              }}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 bg-white dark:bg-slate-900">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {selectedUsers.length > 0 ? (
            <Button 
              variant="destructive" 
              onClick={() => confirmDelete()}
              className="w-full sm:w-auto"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Selected ({selectedUsers.length})
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={exportToCSV} className="w-full sm:w-auto bg-white dark:bg-slate-900">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Link to="/dashboard/users/add" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  Add User
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex gap-4 items-center">
        <select 
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="moderator">Moderator</option>
          <option value="user">User</option>
        </select>

        <select 
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Main Table Card */}
      <Card className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-slate-50/50 dark:bg-slate-900/50 border-b border-border">
              <tr>
                <th scope="col" className="p-4 w-4">
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      checked={data?.data?.length > 0 && selectedUsers.length === data?.data?.length}
                      onChange={handleSelectAll}
                    />
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('firstName')}>
                  <div className="flex items-center">
                    Name
                    {sortBy === 'firstName' && (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />)}
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('email')}>
                  <div className="flex items-center">
                    Email
                    {sortBy === 'email' && (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />)}
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('role')}>
                  <div className="flex items-center">
                    Role
                    {sortBy === 'role' && (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />)}
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => handleSort('status')}>
                  <div className="flex items-center">
                    Status
                    {sortBy === 'status' && (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />)}
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors hidden md:table-cell" onClick={() => handleSort('createdAt')}>
                  <div className="flex items-center">
                    Joined Date
                    {sortBy === 'createdAt' && (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />)}
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                // Skeleton Loader
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="border-b border-border/50 animate-pulse">
                    <td className="p-4"><div className="w-4 h-4 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0"></div>
                        <div className="space-y-2">
                          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
                          <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded"></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-full"></div></td>
                    <td className="px-6 py-4"><div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-full"></div></td>
                    <td className="px-6 py-4 hidden md:table-cell"><div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div></td>
                    <td className="px-6 py-4 text-right"><div className="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-md inline-block"></div></td>
                  </tr>
                ))
              ) : isError || !data?.data?.length ? (
                // Empty State
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Users className="w-12 h-12 mb-4 opacity-20" />
                      <p className="text-lg font-medium text-foreground">No users found</p>
                      <p className="text-sm mt-1">Try adjusting your search or filters.</p>
                      {search && (
                        <Button variant="link" onClick={() => setSearch('')} className="mt-2">
                          Clear search
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                // Data Rows
                data.data.map((user: User, idx: number) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={user._id} 
                    className={`border-b border-border/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors ${selectedUsers.includes(user._id) ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                  >
                    <td className="p-4 w-4">
                      <div className="flex items-center">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          checked={selectedUsers.includes(user._id)}
                          onChange={() => handleSelectOne(user._id)}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.firstName} className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800" />
                        ) : (
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium shadow-sm ${getAvatarColor(user.firstName)}`}>
                            {getInitials(user.firstName, user.lastName)}
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-slate-900 dark:text-white">{user.firstName} {user.lastName}</div>
                          <div className="text-xs text-muted-foreground">{user.username || '@user'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={user.role === 'admin' ? 'default' : user.role === 'moderator' ? 'warning' : 'secondary'} className="capitalize shadow-sm">
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={user.status === 'active' ? 'success' : 'destructive'} className="capitalize shadow-sm">
                        {user.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell text-muted-foreground">
                      {format(new Date(user.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-indigo-600" onClick={() => navigate(`/dashboard/users/${user._id}`)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-indigo-600" onClick={() => navigate(`/dashboard/users/edit/${user._id}`)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-rose-600" onClick={() => confirmDelete(user)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {data?.pagination && data.pagination.pages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between">
            <div className="text-sm text-muted-foreground hidden sm:block">
              Showing <span className="font-medium">{(page - 1) * limit + 1}</span> to <span className="font-medium">{Math.min(page * limit, data.pagination.total)}</span> of <span className="font-medium">{data.pagination.total}</span> users
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, data.pagination.pages) }).map((_, i) => {
                  // Logic to show pages around current page
                  let pageNum = i + 1;
                  if (data.pagination.pages > 5) {
                    if (page > 3 && page < data.pagination.pages - 2) {
                      pageNum = page - 2 + i;
                    } else if (page >= data.pagination.pages - 2) {
                      pageNum = data.pagination.pages - 4 + i;
                    }
                  }
                  
                  return (
                    <Button 
                      key={pageNum}
                      variant={page === pageNum ? "default" : "ghost"}
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.min(data.pagination.pages, p + 1))}
                disabled={page === data.pagination.pages}
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200 dark:border-slate-800"
                onClick={e => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-500" />
                  </div>
                  <h3 className="text-xl font-bold text-center mb-2">Are you absolutely sure?</h3>
                  <p className="text-center text-muted-foreground text-sm">
                    {userToDelete 
                      ? `This action cannot be undone. This will permanently delete the user account for ${userToDelete.firstName} ${userToDelete.lastName} and remove their data from our servers.`
                      : `This action cannot be undone. This will permanently delete ${selectedUsers.length} selected users and remove their data from our servers.`
                    }
                  </p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 flex gap-3 justify-end border-t border-border">
                  <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={executeDelete}
                    disabled={deleteMutation.isPending || bulkDeleteMutation.isPending}
                  >
                    {(deleteMutation.isPending || bulkDeleteMutation.isPending) ? 'Deleting...' : 'Delete Permanently'}
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
