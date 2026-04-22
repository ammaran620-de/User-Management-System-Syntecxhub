import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, UserCheck, UserPlus, ShieldAlert, ArrowUpRight, ArrowDownRight, Clock, Edit, Trash2, LogIn, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import api from '../../services/api';
import { AnalyticsSummary, Activity } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b'];

const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
  const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
  
  if (percent < 0.05) return null; // Don't show labels for tiny slices
  
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function Home() {
  const { data: summaryData, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: async () => {
      const res = await api.get('/analytics/summary');
      return res.data.data as AnalyticsSummary;
    },
  });

  const { data: monthlyData, isLoading: isLoadingMonthly } = useQuery({
    queryKey: ['analytics-monthly'],
    queryFn: async () => {
      const res = await api.get('/analytics/monthly');
      return res.data.data as { month: string; count: number }[];
    },
  });

  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ['analytics-roles'],
    queryFn: async () => {
      const res = await api.get('/analytics/role-distribution');
      return res.data.data as { role: string; count: number }[];
    },
  });

  const { data: activitiesData, isLoading: isLoadingActivities } = useQuery({
    queryKey: ['analytics-activities'],
    queryFn: async () => {
      const res = await api.get('/analytics/activities?limit=5');
      return res.data.data as Activity[];
    },
  });

  const StatCard = ({ title, value, icon: Icon, trend, colorClass, borderClass, delay }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card className={`glass-card hover:-translate-y-1 transition-transform duration-300 ${borderClass}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
              <h3 className="text-3xl font-bold">{value !== undefined ? value : '-'}</h3>
            </div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorClass}`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          </div>
          {trend !== undefined && (
            <div className="mt-4 flex items-center text-sm">
              <span className={`flex items-center font-medium ${trend >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {trend >= 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                {Math.abs(trend)}%
              </span>
              <span className="text-muted-foreground ml-2">vs last month</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Users" 
          value={isLoadingSummary ? '...' : summaryData?.totalUsers} 
          icon={Users} 
          trend={summaryData?.percentageChange}
          colorClass="bg-gradient-to-br from-indigo-500 to-indigo-600"
          borderClass="!border-indigo-400 dark:!border-indigo-500/50"
          delay={0.1}
        />
        <StatCard 
          title="Active Users" 
          value={isLoadingSummary ? '...' : summaryData?.activeUsers} 
          icon={UserCheck} 
          colorClass="bg-gradient-to-br from-emerald-500 to-emerald-600"
          borderClass="!border-emerald-400 dark:!border-emerald-500/50"
          delay={0.2}
        />
        <StatCard 
          title="New This Month" 
          value={isLoadingSummary ? '...' : summaryData?.newUsersThisMonth} 
          icon={UserPlus} 
          colorClass="bg-gradient-to-br from-violet-500 to-violet-600"
          borderClass="!border-violet-400 dark:!border-violet-500/50"
          delay={0.3}
        />
        <StatCard 
          title="Total Admins" 
          value={isLoadingSummary ? '...' : summaryData?.adminsCount} 
          icon={ShieldAlert} 
          colorClass="bg-gradient-to-br from-amber-500 to-amber-600"
          borderClass="!border-amber-400 dark:!border-amber-500/50"
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <motion.div 
          className="lg:col-span-2"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <Card className="glass-card h-full">
            <CardHeader>
              <CardTitle>Registration Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                {isLoadingMonthly ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="count" stroke="#6366f1" fillOpacity={1} fill="url(#colorCount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Role Distribution Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
        >
          <Card className="glass-card h-full">
            <CardHeader>
              <CardTitle>Role Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                {isLoadingRole ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={roleData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="role"
                      >
                        {roleData?.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="flex justify-center gap-4 mt-4">
                {roleData?.map((entry, index) => (
                  <div key={entry.role} className="flex items-center text-sm capitalize">
                    <span 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    {entry.role}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.4 }}
      >
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingActivities ? (
              <div className="py-8 flex justify-center">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : activitiesData && activitiesData.length > 0 ? (
              <div className="space-y-4">
                {activitiesData.map((activity, index) => {
                  let Icon = Clock;
                  let colorClass = 'text-slate-500';
                  let bgClass = 'bg-slate-100 dark:bg-slate-800';
                  
                  if (activity.action === 'created') { Icon = UserPlus; colorClass = 'text-emerald-500'; bgClass = 'bg-emerald-50 dark:bg-emerald-500/10'; }
                  else if (activity.action === 'updated') { Icon = Edit; colorClass = 'text-amber-500'; bgClass = 'bg-amber-50 dark:bg-amber-500/10'; }
                  else if (activity.action === 'deleted') { Icon = Trash2; colorClass = 'text-rose-500'; bgClass = 'bg-rose-50 dark:bg-rose-500/10'; }
                  else if (activity.action === 'login') { Icon = LogIn; colorClass = 'text-indigo-500'; bgClass = 'bg-indigo-50 dark:bg-indigo-500/10'; }
                  else if (activity.action === 'logout') { Icon = LogOut; colorClass = 'text-slate-500'; bgClass = 'bg-slate-50 dark:bg-slate-500/10'; }
                  
                  return (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      key={activity._id} 
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800 group"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${bgClass}`}>
                        <Icon className={`w-5 h-5 ${colorClass}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-900 dark:text-slate-100 truncate">
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">{activity.adminName}</span>
                          {' '}
                          <span className="text-muted-foreground">
                            {activity.action === 'created' ? 'created new' : 
                            activity.action === 'updated' ? 'updated details for' : 
                            activity.action === 'deleted' ? 'deleted' : 
                            activity.action === 'login' ? 'logged into' : 'logged out of'}
                          </span>
                          {' '}
                          <span className="font-medium">{activity.targetType === 'user' ? 'user' : 'admin'} {activity.targetName}</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          <Clock className="w-3 h-3" />
                          {format(new Date(activity.createdAt), 'MMM d, yyyy • h:mm a')}
                        </p>
                      </div>
                      <Badge variant={
                        activity.action === 'created' ? 'success' :
                        activity.action === 'deleted' ? 'destructive' :
                        activity.action === 'updated' ? 'warning' : 'secondary'
                      } className="shadow-sm hidden sm:inline-flex capitalize">
                        {activity.action}
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No recent activity found.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
