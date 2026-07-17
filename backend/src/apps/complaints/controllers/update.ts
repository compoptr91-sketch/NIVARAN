import { Response } from 'express';
import { AuthenticatedRequest } from '../../../utils/auth.middleware.js';
import { complaintsService } from '../services/complaints.service.js';
import { updateComplaintSchema } from '../dtos/complaints.dto.js';

export const updateComplaint = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId!;
    const role = req.user?.role!;
    const complaintId = parseInt(req.params.id as string, 10);

    if (isNaN(complaintId)) {
      return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });
    }

    const body = updateComplaintSchema.parse(req.body);
    const updated = await complaintsService.updateComplaint(userId, role, complaintId, body);

    res.status(200).json({
      status: 'success',
      message: 'Complaint updated successfully',
      data: { complaint: updated },
    });
  } catch (error: any) {
    res.status(400).json({
      status: 'fail',
      message: error.message || 'Complaint update failed',
    });
  }
};
