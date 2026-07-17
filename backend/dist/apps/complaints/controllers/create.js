import { complaintsService } from '../services/complaints.service.js';
import { createComplaintSchema } from '../dtos/complaints.dto.js';
export const createComplaint = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const body = createComplaintSchema.parse(req.body);
        const complaint = await complaintsService.createComplaint(userId, body);
        res.status(201).json({
            status: 'success',
            message: 'Complaint submitted and processed successfully.',
            data: { complaint },
        });
    }
    catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message || 'Complaint creation failed',
        });
    }
};
