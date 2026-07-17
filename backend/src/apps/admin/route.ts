import { Router } from 'express';
import { authMiddleware } from '../../utils/auth.middleware.js';
import {
  getUsers,
  updateLimits,
  updateRole,
  getAnalytics,
  officerAssistant,
  getAllComplaints,
  reopenComplaint,
  closeComplaint,
  resolveComplaint,
  createDepartment,
  getDepartments,
} from './controllers/admin.js';
import { ROLES } from '../../constants/index.js';
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../utils/auth.middleware.js';

const router = Router();

// Admin/Officer guard middleware
const requireAdminOrOfficer = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (req.user?.role === ROLES.ADMIN || req.user?.role === ROLES.OFFICER) {
    return next();
  }
  return res.status(403).json({ status: 'fail', message: 'Access denied. Admin or Officer role required.' });
};

const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (req.user?.role === ROLES.ADMIN) return next();
  return res.status(403).json({ status: 'fail', message: 'Access denied. Admin role required.' });
};

router.use(authMiddleware);

// Department management
router.post('/departments', requireAdmin, createDepartment);
router.get('/departments', requireAdmin, getDepartments);

router.get('/users', requireAdminOrOfficer, getUsers);
router.patch('/users/:id/limits', requireAdmin, updateLimits);
router.patch('/users/:id/role', requireAdmin, updateRole);
router.get('/analytics', requireAdminOrOfficer, getAnalytics);
router.post('/assistant', requireAdminOrOfficer, officerAssistant);

// Complaint management for Admins
router.get('/complaints', requireAdmin, getAllComplaints);
router.patch('/complaints/:id/reopen', requireAdmin, reopenComplaint);
router.patch('/complaints/:id/close', requireAdmin, closeComplaint);
router.patch('/complaints/:id/resolve', requireAdmin, resolveComplaint);

export default router;
