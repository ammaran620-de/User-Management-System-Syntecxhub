import { Response } from 'express';
import User from '../models/User';
import Activity from '../models/Activity';
import { AuthRequest } from '../middleware/auth';

// @desc    Get analytics summary
// @route   GET /api/v1/analytics/summary
// @access  Private
export const getSummary = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const inactiveUsers = await User.countDocuments({ status: 'inactive' });
    const adminsCount = await User.countDocuments({ role: 'admin' });

    // New users this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    // Last month's total for comparison
    const startOfLastMonth = new Date();
    startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);
    startOfLastMonth.setDate(1);
    startOfLastMonth.setHours(0, 0, 0, 0);

    const endOfLastMonth = new Date();
    endOfLastMonth.setDate(0);
    endOfLastMonth.setHours(23, 59, 59, 999);

    const lastMonthUsers = await User.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    });

    // Calculate percentage change
    const percentageChange =
      lastMonthUsers > 0
        ? (((newUsersThisMonth - lastMonthUsers) / lastMonthUsers) * 100).toFixed(1)
        : newUsersThisMonth > 0
        ? '100'
        : '0';

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        adminsCount,
        newUsersThisMonth,
        percentageChange: parseFloat(percentageChange as string),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get monthly registrations (last 6 months)
// @route   GET /api/v1/analytics/monthly
// @access  Private
export const getMonthlyRegistrations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const months = 6;
    const data: { month: string; count: number }[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const start = new Date();
      start.setMonth(start.getMonth() - i);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      end.setDate(0);
      end.setHours(23, 59, 59, 999);

      const count = await User.countDocuments({
        createdAt: { $gte: start, $lte: end },
      });

      const monthName = start.toLocaleString('default', {
        month: 'short',
        year: 'numeric',
      });

      data.push({ month: monthName, count });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get role distribution
// @route   GET /api/v1/analytics/role-distribution
// @access  Private
export const getRoleDistribution = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const distribution = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
        },
      },
    ]);

    const data = distribution.map((item) => ({
      role: item._id,
      count: item.count,
    }));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get recent activities
// @route   GET /api/v1/analytics/activities
// @access  Private
export const getRecentActivities = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;

    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      data: activities,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
