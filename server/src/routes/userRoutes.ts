import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  bulkDeleteUsers,
  uploadAvatar,
} from '../controllers/userController';
import verifyToken from '../middleware/auth';

const router = Router();

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `avatar-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif|webp/;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  },
});

// All routes require authentication
router.use(verifyToken);

router.route('/').get(getUsers).post(createUser);
router.delete('/bulk-delete', bulkDeleteUsers);
router.route('/:id').get(getUser).put(updateUser).delete(deleteUser);
router.post('/:id/upload', upload.single('avatar'), uploadAvatar);

export default router;
