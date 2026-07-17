import { Router } from 'express';
import { authMiddleware } from '../../utils/auth.middleware.js';
import { getUsers, updateLimits, updateRole, getAnalytics, officerAssistant } from './controllers/admin.js';
import { ROLES } from '../../constants/index.js';
const router = Router();
// Admin/Officer guard middleware
const requireAdminOrOfficer = (req, res, next) => {
    if (req.user?.role === ROLES.ADMIN || req.user?.role === ROLES.OFFICER) {
        return next();
    }
    return res.status(403).json({ status: 'fail', message: 'Access denied. Admin or Officer role required.' });
};
const requireAdmin = (req, res, next) => {
    if (req.user?.role === ROLES.ADMIN)
        return next();
    return res.status(403).json({ status: 'fail', message: 'Access denied. Admin role required.' });
};
router.use(authMiddleware);
router.get('/users', requireAdminOrOfficer, getUsers);
router.patch('/users/:id/limits', requireAdmin, updateLimits);
router.patch('/users/:id/role', requireAdmin, updateRole);
router.get('/analytics', requireAdminOrOfficer, getAnalytics);
router.post('/assistant', requireAdminOrOfficer, officerAssistant);
export default router;
