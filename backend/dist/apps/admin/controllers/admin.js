import { adminService } from '../services/admin.service.js';
export const getUsers = async (req, res) => {
    try {
        const query = req.query.query || '';
        const userList = await adminService.searchUsers(query);
        res.status(200).json({ status: 'success', message: 'Users retrieved', data: { users: userList } });
    }
    catch (error) {
        res.status(400).json({ status: 'fail', message: error.message || 'Failed to fetch users' });
    }
};
export const updateLimits = async (req, res) => {
    try {
        const targetId = parseInt(req.params.id, 10);
        if (isNaN(targetId))
            return res.status(400).json({ status: 'fail', message: 'Invalid user ID' });
        const { uploadLimit, searchLimit } = req.body;
        const updated = await adminService.updateUserLimits(targetId, uploadLimit, searchLimit);
        res.status(200).json({ status: 'success', message: 'User limits updated', data: { user: updated } });
    }
    catch (error) {
        res.status(400).json({ status: 'fail', message: error.message || 'Limit update failed' });
    }
};
export const updateRole = async (req, res) => {
    try {
        const targetId = parseInt(req.params.id, 10);
        if (isNaN(targetId))
            return res.status(400).json({ status: 'fail', message: 'Invalid user ID' });
        const { role } = req.body;
        const updated = await adminService.updateUserRole(targetId, role);
        res.status(200).json({ status: 'success', message: 'User role updated', data: updated });
    }
    catch (error) {
        res.status(400).json({ status: 'fail', message: error.message || 'Role update failed' });
    }
};
export const getAnalytics = async (_req, res) => {
    try {
        const analytics = await adminService.getAnalytics();
        res.status(200).json({ status: 'success', message: 'Analytics retrieved', data: analytics });
    }
    catch (error) {
        res.status(400).json({ status: 'fail', message: error.message || 'Analytics failed' });
    }
};
export const officerAssistant = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message?.trim())
            return res.status(400).json({ status: 'fail', message: 'Message is required' });
        const result = await adminService.officerAssistant(message.trim());
        res.status(200).json({ status: 'success', message: 'Assistant responded', data: result });
    }
    catch (error) {
        res.status(400).json({ status: 'fail', message: error.message || 'Assistant failed' });
    }
};
