import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Check, ChevronRight, ChevronLeft, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Label } from '../../components/ui/Label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const formSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  role: z.enum(['admin', 'user', 'moderator']),
  status: z.enum(['active', 'inactive']),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof formSchema>;

export default function AddUser() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      role: 'user',
      status: 'active',
      phone: '',
      username: '',
    },
    mode: 'onChange',
  });

  const handleNext = async () => {
    let fieldsToValidate: any[] = [];
    if (step === 1) fieldsToValidate = ['firstName', 'lastName', 'email', 'phone'];
    if (step === 2) fieldsToValidate = ['username', 'password', 'confirmPassword', 'role', 'status'];

    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) setStep((s) => s + 1);
  };

  const handlePrev = () => setStep((s) => s - 1);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files are allowed');
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: FormValues) => {
    try {
      setIsSubmitting(true);
      
      // 1. Create user
      const userRes = await api.post('/users', {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        username: data.username,
        password: data.password,
        role: data.role,
        status: data.status,
      });

      const userId = userRes.data.data._id;

      // 2. Upload avatar if exists
      if (avatarFile && userId) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        
        await api.post(`/users/${userId}/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      toast.success('User created successfully');
      navigate('/dashboard/users');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formValues = watch();

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Add New User</h1>
        <p className="text-muted-foreground">Fill in the details to create a new user account.</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-indigo-500"
            initial={{ width: '0%' }}
            animate={{ width: `${((step - 1) / 2) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="flex justify-between relative z-10 px-2 sm:px-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex flex-col items-center gap-2">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                  step >= s ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {step > s ? <Check className="w-5 h-5" /> : s}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${step >= s ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                {s === 1 ? 'Basic Info' : s === 2 ? 'Account Info' : 'Review'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Card className="glass-card overflow-hidden">
        <div className="relative min-h-[400px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {/* STEP 1: Basic Info */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 space-y-6"
                >
                  <CardTitle className="text-xl mb-4">Basic Information</CardTitle>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" {...register('firstName')} className={errors.firstName ? 'border-destructive' : ''} />
                      {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message as string}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" {...register('lastName')} className={errors.lastName ? 'border-destructive' : ''} />
                      {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message as string}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" type="email" {...register('email')} className={errors.email ? 'border-destructive' : ''} />
                      {errors.email && <p className="text-xs text-destructive">{errors.email.message as string}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number (Optional)</Label>
                      <Input id="phone" {...register('phone')} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Account Info */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 space-y-6"
                >
                  <CardTitle className="text-xl mb-4">Account Settings</CardTitle>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username (Optional)</Label>
                      <Input id="username" {...register('username')} className={errors.username ? 'border-destructive' : ''} />
                      {errors.username && <p className="text-xs text-destructive">{errors.username.message as string}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <select 
                        id="role" 
                        {...register('role')}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input id="password" type="password" {...register('password')} className={errors.password ? 'border-destructive' : ''} />
                      {errors.password && <p className="text-xs text-destructive">{errors.password.message as string}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input id="confirmPassword" type="password" {...register('confirmPassword')} className={errors.confirmPassword ? 'border-destructive' : ''} />
                      {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message as string}</p>}
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="status">Account Status</Label>
                      <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-slate-900 border rounded-lg p-3 flex-1 border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors">
                          <input type="radio" value="active" {...register('status')} className="text-indigo-600 focus:ring-indigo-500" />
                          <span className="text-sm font-medium">Active</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-slate-900 border rounded-lg p-3 flex-1 border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors">
                          <input type="radio" value="inactive" {...register('status')} className="text-indigo-600 focus:ring-indigo-500" />
                          <span className="text-sm font-medium text-slate-500">Inactive</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Review & Image Upload */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 space-y-6"
                >
                  <CardTitle className="text-xl mb-4">Review & Profile Image</CardTitle>
                  
                  <div className="flex flex-col md:flex-row gap-8">
                    {/* Image Upload Area */}
                    <div className="md:w-1/3">
                      <Label className="mb-2 block">Profile Avatar</Label>
                      <div 
                        className={`mt-2 border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center transition-colors h-48 cursor-pointer relative overflow-hidden group ${
                          dragActive ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 bg-slate-50 dark:bg-slate-900/50'
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleChange} 
                          accept="image/*" 
                          className="hidden" 
                        />
                        
                        {avatarPreview ? (
                          <>
                            <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover absolute inset-0 z-0" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                              <span className="text-white text-sm font-medium flex items-center gap-2">
                                <UploadCloud className="w-4 h-4" /> Change Image
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="space-y-2 pointer-events-none text-muted-foreground flex flex-col items-center">
                            <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-2">
                              <UploadCloud className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <p className="text-sm font-medium">Click or drag image here</p>
                            <p className="text-xs">Max size: 5MB</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="md:w-2/3 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-indigo-500" />
                        User Summary
                      </h4>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6 text-sm">
                        <div>
                          <dt className="text-muted-foreground mb-1">Full Name</dt>
                          <dd className="font-medium">{formValues.firstName} {formValues.lastName}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground mb-1">Email</dt>
                          <dd className="font-medium">{formValues.email}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground mb-1">Username</dt>
                          <dd className="font-medium">{formValues.username || '-'}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground mb-1">Phone</dt>
                          <dd className="font-medium">{formValues.phone || '-'}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground mb-1">Role</dt>
                          <dd><Badge variant="outline" className="capitalize">{formValues.role}</Badge></dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground mb-1">Status</dt>
                          <dd>
                            <Badge variant={formValues.status === 'active' ? 'success' : 'destructive'} className="capitalize">
                              {formValues.status}
                            </Badge>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <CardFooter className="flex justify-between border-t border-border/50 bg-muted/20 py-4 mt-6">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handlePrev} 
                disabled={step === 1 || isSubmitting}
              >
                <ChevronLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              
              {step < 3 ? (
                <Button type="button" onClick={handleNext}>
                  Next <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" /> Create User
                    </>
                  )}
                </Button>
              )}
            </CardFooter>
          </form>
        </div>
      </Card>
    </div>
  );
}
