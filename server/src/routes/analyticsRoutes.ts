import { Router } from 'express';
import {
  getSummary,
  getMonthlyRegistrations,
  getRoleDistribution,
  getRecentActivities,
} from '../controllers/analyticsController';
import verifyToken from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(verifyToken);

router.get('/summary', getSummary);
router.get('/monthly', getMonthlyRegistrations);
router.get('/role-distribution', getRoleDistribution);
router.get('/activities', getRecentActivities);

export default router;
