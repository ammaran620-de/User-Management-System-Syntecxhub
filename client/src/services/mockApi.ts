import MockAdapter from 'axios-mock-adapter';
import api from './api';
import { format, subDays, subMonths } from 'date-fns';

const mock = new MockAdapter(api, { delayResponse: 500 });

// Fake Data Initialization
const mockUser = {
  _id: '64a1b2c3d4e5f60012345678',
  name: 'Admin User',
  email: 'admin@uservault.pro',
  role: 'admin',
  status: 'active',
};

// Check local storage first
let mockUsersList: any[] = [];
const storedUsers = localStorage.getItem('uservault_mock_users');
if (storedUsers) {
  mockUsersList = JSON.parse(storedUsers);
} else {
  mockUsersList = Array.from({ length: 15 }).map((_, i) => ({
    _id: `user_${i}`,
    firstName: `User${i}`,
    lastName: `Test`,
    email: `user${i}@example.com`,
    role: i % 3 === 0 ? 'admin' : i % 5 === 0 ? 'moderator' : 'user',
    status: i % 4 === 0 ? 'inactive' : 'active',
    createdAt: subDays(new Date(), i * 2).toISOString(),
    updatedAt: subDays(new Date(), i * 2).toISOString(),
    lastLogin: subDays(new Date(), i).toISOString(),
  }));
  localStorage.setItem('uservault_mock_users', JSON.stringify(mockUsersList));
}

let mockActivities: any[] = [];
const storedActivities = localStorage.getItem('uservault_mock_activities');
if (storedActivities) {
  mockActivities = JSON.parse(storedActivities);
} else {
  mockActivities = Array.from({ length: 5 }).map((_, i) => ({
    _id: `act_${i}`,
    adminName: 'Admin User',
    action: ['created', 'updated', 'deleted', 'login'][i % 4],
    targetType: 'user',
    targetName: `User${i} Test`,
    createdAt: subDays(new Date(), i).toISOString(),
  }));
  localStorage.setItem('uservault_mock_activities', JSON.stringify(mockActivities));
}

const saveState = () => {
  localStorage.setItem('uservault_mock_users', JSON.stringify(mockUsersList));
  localStorage.setItem('uservault_mock_activities', JSON.stringify(mockActivities));
};

// Mock Routes

// Auth
mock.onPost('/auth/login').reply(200, { success: true, token: 'mock-jwt-token', data: mockUser });
mock.onPost('/auth/register').reply(200, { success: true, token: 'mock-jwt-token', data: mockUser });
mock.onGet('/auth/me').reply(200, { success: true, data: mockUser });

mock.onPut('/auth/update-profile').reply((config) => {
  const data = JSON.parse(config.data);
  const updatedUser = { ...mockUser, ...data };
  return [200, { success: true, data: updatedUser }];
});

mock.onPut('/auth/change-password').reply(200, { success: true, message: 'Password updated successfully' });

// Users
mock.onGet(/\/users\/.+/).reply((config) => {
  const id = config.url?.split('/').pop();
  if (id && !config.url?.includes('?')) {
    const user = mockUsersList.find(u => u._id === id) || mockUsersList[0];
    return [200, { success: true, data: user }];
  }
  return [404, { success: false, message: 'User not found' }];
});

mock.onGet(/\/users(\?.*)?$/).reply((config) => {
  // Parse query parameters
  const urlParams = new URLSearchParams(config.url?.split('?')[1] || '');
  const page = parseInt(urlParams.get('page') || '1');
  const limit = parseInt(urlParams.get('limit') || '10');
  const search = urlParams.get('search') || '';
  const role = urlParams.get('role') || 'all';
  const status = urlParams.get('status') || 'all';
  const sortBy = urlParams.get('sortBy') || 'createdAt';
  const sortOrder = urlParams.get('sortOrder') || 'desc';

  // Apply filters
  let filteredUsers = [...mockUsersList];
  
  if (search) {
    const s = search.toLowerCase();
    filteredUsers = filteredUsers.filter(u => 
      u.firstName.toLowerCase().includes(s) || 
      u.lastName.toLowerCase().includes(s) || 
      u.email.toLowerCase().includes(s)
    );
  }
  
  if (role !== 'all') {
    filteredUsers = filteredUsers.filter(u => u.role === role);
  }
  
  if (status !== 'all') {
    filteredUsers = filteredUsers.filter(u => u.status === status);
  }

  // Apply sorting
  filteredUsers.sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Apply pagination
  const startIndex = (page - 1) * limit;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + limit);

  return [200, {
    success: true,
    data: paginatedUsers,
    pagination: { 
      total: filteredUsers.length, 
      page, 
      limit, 
      pages: Math.ceil(filteredUsers.length / limit) 
    }
  }];
});

mock.onPost('/users').reply((config) => {
  const newUser = JSON.parse(config.data);
  const createdUser = {
    ...newUser,
    _id: `user_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
  };
  mockUsersList = [createdUser, ...mockUsersList];
  
  mockActivities = [
    {
      _id: `act_${Math.random()}`,
      adminName: 'Admin User',
      action: 'created',
      targetType: 'user',
      targetName: `${createdUser.firstName} ${createdUser.lastName}`,
      createdAt: new Date().toISOString(),
    },
    ...mockActivities
  ];
  saveState();

  return [200, { success: true, data: createdUser }];
});

mock.onPut(/\/users\/.+/).reply((config) => {
  const id = config.url?.split('/').pop();
  const updates = JSON.parse(config.data);
  
  let updatedUser = null;
  mockUsersList = mockUsersList.map(u => {
    if (u._id === id) {
      updatedUser = { ...u, ...updates, updatedAt: new Date().toISOString() };
      return updatedUser;
    }
    return u;
  });
  
  if (updatedUser) {
    mockActivities = [
      {
        _id: `act_${Math.random()}`,
        adminName: 'Admin User',
        action: 'updated',
        targetType: 'user',
        targetName: `${(updatedUser as any).firstName} ${(updatedUser as any).lastName}`,
        createdAt: new Date().toISOString(),
      },
      ...mockActivities
    ];
    saveState();
    return [200, { success: true, data: updatedUser }];
  }
  return [404, { success: false, message: 'Not found' }];
});

mock.onDelete(/\/users\/.+/).reply((config) => {
  const id = config.url?.split('/').pop();
  const user = mockUsersList.find(u => u._id === id);
  if (user) {
    mockUsersList = mockUsersList.filter(u => u._id !== id);
    mockActivities = [
      {
        _id: `act_${Math.random()}`,
        adminName: 'Admin User',
        action: 'deleted',
        targetType: 'user',
        targetName: `${user.firstName} ${user.lastName}`,
        createdAt: new Date().toISOString(),
      },
      ...mockActivities
    ];
    saveState();
    return [200, { success: true }];
  }
  return [404, { success: false }];
});

mock.onPost('/users/bulk-delete').reply((config) => {
  const { ids } = JSON.parse(config.data);
  mockUsersList = mockUsersList.filter(u => !ids.includes(u._id));
  saveState();
  return [200, { success: true }];
});

// Analytics
mock.onGet('/analytics/summary').reply(() => {
  const totalUsers = mockUsersList.length;
  const activeUsers = mockUsersList.filter(u => u.status === 'active').length;
  const adminsCount = mockUsersList.filter(u => u.role === 'admin').length;
  return [200, {
    success: true,
    data: { totalUsers, activeUsers, newUsersThisMonth: 24, adminsCount, percentageChange: 12.5 }
  }];
});

mock.onGet('/analytics/monthly').reply(200, {
  success: true,
  data: Array.from({ length: 6 }).map((_, i) => ({
    month: format(subMonths(new Date(), 5 - i), 'MMM'),
    count: Math.floor(Math.random() * 50) + 10
  }))
});

mock.onGet('/analytics/role-distribution').reply(() => {
  const admin = mockUsersList.filter(u => u.role === 'admin').length;
  const moderator = mockUsersList.filter(u => u.role === 'moderator').length;
  const user = mockUsersList.filter(u => u.role === 'user').length;
  return [200, {
    success: true,
    data: [
      { role: 'admin', count: admin },
      { role: 'moderator', count: moderator },
      { role: 'user', count: user }
    ]
  }];
});

mock.onGet(/\/analytics\/activities.*/).reply(() => {
  return [200, {
    success: true,
    data: mockActivities.slice(0, 5)
  }];
});

export default mock;
