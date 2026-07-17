import { complaintsService } from '../services/complaints.service.js';
export const deleteComplaint = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role;
        const complaintId = parseInt(req.params.id, 10);
        if (isNaN(complaintId)) {
            return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });
        }
        await complaintsService.deleteComplaint(userId, role, complaintId);
        res.status(200).json({
            status: 'success',
            message: 'Complaint deleted successfully',
        });
    }
    catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message || 'Complaint deletion failed',
        });
    }
};
