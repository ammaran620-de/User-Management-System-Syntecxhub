import { Request, Response } from 'express';
import Admin from '../models/Admin';
import Activity from '../models/Activity';
import generateToken from '../utils/generateToken';
import { AuthRequest } from '../middleware/auth';

// @desc    Register admin
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Check if admin exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      res.status(400).json({
        success: false,
        message: 'Admin with this email already exists',
      });
      return;
    }

    // Create admin
    const admin = await Admin.create({ name, email, password });

    // Log activity
    await Activity.create({
      action: 'created',
      targetType: 'admin',
      targetId: admin._id.toString(),
      targetName: admin.name,
      adminId: admin._id.toString(),
      adminName: admin.name,
      details: 'Admin account created',
    });

    const token = generateToken(admin._id.toString());

    res.status(201).json({
      success: true,
      data: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        avatar: admin.avatar,
        createdAt: admin.createdAt,
      },
      token,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Login admin
// @route   POST /api/v1/auth/login
// @access  Public
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
      return;
    }

    // Find admin with password
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
      return;
    }

    // Check password
    const isMatch = await admin.matchPassword(password);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
      return;
    }

    // Log activity
    await Activity.create({
      action: 'login',
      targetType: 'admin',
      targetId: admin._id.toString(),
      targetName: admin.name,
      adminId: admin._id.toString(),
      adminName: admin.name,
      details: 'Admin logged in',
    });

    const token = generateToken(admin._id.toString());

    res.status(200).json({
      success: true,
      data: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        avatar: admin.avatar,
        createdAt: admin.createdAt,
      },
      token,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Logout admin
// @route   POST /api/v1/auth/logout
// @access  Private
export const logout = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    // Log activity
    if (req.admin) {
      await Activity.create({
        action: 'logout',
        targetType: 'admin',
        targetId: req.admin._id.toString(),
        targetName: req.admin.name,
        adminId: req.admin._id.toString(),
        adminName: req.admin.name,
        details: 'Admin logged out',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get logged-in admin profile
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const admin = await Admin.findById(req.admin._id);

    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body;

    const admin = await Admin.findOne({ email });

    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'No admin found with this email',
      });
      return;
    }

    // In production, send email with reset token
    // For now, just return success
    res.status(200).json({
      success: true,
      message: 'Password reset link sent to email',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Reset password
// @route   POST /api/v1/auth/reset-password
// @access  Public
export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, newPassword } = req.body;

    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'No admin found with this email',
      });
      return;
    }

    admin.password = newPassword;
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Update admin profile
// @route   PUT /api/v1/auth/update-profile
// @access  Private
export const updateProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { name, email } = req.body;

    const admin = await Admin.findByIdAndUpdate(
      req.admin._id,
      { name, email },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Change admin password
// @route   PUT /api/v1/auth/change-password
// @access  Private
export const changePassword = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    const admin = await Admin.findById(req.admin._id).select('+password');

    if (!admin) {
      res.status(404).json({
        success: false,
        message: 'Admin not found',
      });
      return;
    }

    // Check current password
    const isMatch = await admin.matchPassword(currentPassword);

    if (!isMatch) {
      res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
      return;
    }

    admin.password = newPassword;
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
