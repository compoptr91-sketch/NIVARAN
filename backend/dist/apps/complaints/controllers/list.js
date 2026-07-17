import { complaintsService } from '../services/complaints.service.js';
export const listComplaints = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role;
        const complaints = await complaintsService.getComplaints(userId, role);
        res.status(200).json({
            status: 'success',
            message: 'Complaints retrieved successfully',
            data: { complaints },
        });
    }
    catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message || 'Failed to retrieve complaints',
        });
    }
};
export const getComplaintById = async (req, res) => {
    try {
        const complaintId = parseInt(req.params.id, 10);
        if (isNaN(complaintId)) {
            return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });
        }
        const complaint = await complaintsService.getComplaintById(complaintId);
        res.status(200).json({
            status: 'success',
            message: 'Complaint retrieved',
            data: { complaint },
        });
    }
    catch (error) {
        res.status(404).json({
            status: 'fail',
            message: error.message || 'Complaint not found',
        });
    }
};
