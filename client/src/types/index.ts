export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  username?: string;
  role: 'admin' | 'user' | 'moderator';
  status: 'active' | 'inactive';
  avatar?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface Activity {
  _id: string;
  action: 'created' | 'updated' | 'deleted' | 'login' | 'logout';
  targetType: 'user' | 'admin';
  targetId: string;
  targetName: string;
  adminId: string;
  adminName: string;
  details: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminsCount: number;
  newUsersThisMonth: number;
  percentageChange: number;
}
