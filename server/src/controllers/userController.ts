import { Request, Response } from 'express';
import User from '../models/User';
import Activity from '../models/Activity';
import { AuthRequest } from '../middleware/auth';
import cloudinary from '../config/cloudinary';
import fs from 'fs';

// @desc    Get all users
// @route   GET /api/v1/users
// @access  Private
export const getUsers = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = {};

    // Search by name or email
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search as string, 'i');
      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
        { username: searchRegex },
      ];
    }

    // Filter by role
    if (req.query.role && req.query.role !== 'all') {
      filter.role = req.query.role;
    }

    // Filter by status
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    // Build sort
    let sort: any = { createdAt: -1 };
    if (req.query.sortBy) {
      const sortField = req.query.sortBy as string;
      const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
      sort = { [sortField]: sortOrder };
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('-password');

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Get single user
// @route   GET /api/v1/users/:id
// @access  Private
export const getUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Create user
// @route   POST /api/v1/users
// @access  Private
export const createUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { firstName, lastName, email, phone, username, password, role, status } =
      req.body;

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, ...(username ? [{ username }] : [])],
    });

    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'User with this email or username already exists',
      });
      return;
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      username,
      password,
      role,
      status,
    });

    // Log activity
    await Activity.create({
      action: 'created',
      targetType: 'user',
      targetId: user._id.toString(),
      targetName: `${user.firstName} ${user.lastName}`,
      adminId: req.admin._id.toString(),
      adminName: req.admin.name,
      details: `Created user ${user.firstName} ${user.lastName}`,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete (userResponse as any).password;

    res.status(201).json({
      success: true,
      data: userResponse,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Update user
// @route   PUT /api/v1/users/:id
// @access  Private
export const updateUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Update fields
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    // Log activity
    await Activity.create({
      action: 'updated',
      targetType: 'user',
      targetId: user._id.toString(),
      targetName: `${user.firstName} ${user.lastName}`,
      adminId: req.admin._id.toString(),
      adminName: req.admin.name,
      details: `Updated user ${user.firstName} ${user.lastName}`,
    });

    res.status(200).json({
      success: true,
      data: updatedUser,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/v1/users/:id
// @access  Private
export const deleteUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    await User.findByIdAndDelete(req.params.id);

    // Log activity
    await Activity.create({
      action: 'deleted',
      targetType: 'user',
      targetId: user._id.toString(),
      targetName: `${user.firstName} ${user.lastName}`,
      adminId: req.admin._id.toString(),
      adminName: req.admin.name,
      details: `Deleted user ${user.firstName} ${user.lastName}`,
    });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Bulk delete users
// @route   DELETE /api/v1/users/bulk-delete
// @access  Private
export const bulkDeleteUsers = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Please provide an array of user IDs',
      });
      return;
    }

    // Get user names for activity log
    const users = await User.find({ _id: { $in: ids } });
    const names = users.map((u) => `${u.firstName} ${u.lastName}`).join(', ');

    await User.deleteMany({ _id: { $in: ids } });

    // Log activity
    await Activity.create({
      action: 'deleted',
      targetType: 'user',
      targetId: ids.join(','),
      targetName: names,
      adminId: req.admin._id.toString(),
      adminName: req.admin.name,
      details: `Bulk deleted ${ids.length} users`,
    });

    res.status(200).json({
      success: true,
      message: `${ids.length} users deleted successfully`,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Upload user profile image
// @route   POST /api/v1/users/:id/upload
// @access  Private
export const uploadAvatar = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
      return;
    }

    try {
      // Upload to Cloudinary
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'uservault-pro/avatars',
        width: 300,
        crop: 'scale',
      });

      // Update user avatar
      user.avatar = result.secure_url;
      await user.save();

      // Clean up local file
      fs.unlinkSync(req.file.path);

      res.status(200).json({
        success: true,
        data: { avatar: result.secure_url },
      });
    } catch (cloudinaryError) {
      // If Cloudinary fails, save file path as avatar (fallback)
      if (req.file) {
        user.avatar = `/uploads/${req.file.filename}`;
        await user.save();
        
        res.status(200).json({
          success: true,
          data: { avatar: user.avatar },
        });
      }
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
