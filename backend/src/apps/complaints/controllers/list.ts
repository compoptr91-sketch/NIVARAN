import { Response } from 'express';
import { AuthenticatedRequest } from '../../../utils/auth.middleware.js';
import { complaintsService } from '../services/complaints.service.js';

export const listComplaints = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId!;
    const role = req.user?.role!;
    const department = req.user?.department;

    const complaints = await complaintsService.getComplaints(userId, role, department);

    res.status(200).json({
      status: 'success',
      message: 'Complaints retrieved successfully',
      data: { complaints },
    });
  } catch (error: any) {
    res.status(400).json({
      status: 'fail',
      message: error.message || 'Failed to retrieve complaints',
    });
  }
};

export const getComplaintById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const complaintId = parseInt(req.params.id as string, 10);
    if (isNaN(complaintId)) {
      return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });
    }

    const complaint = await complaintsService.getComplaintById(complaintId);

    res.status(200).json({
      status: 'success',
      message: 'Complaint retrieved',
      data: { complaint },
    });
  } catch (error: any) {
    res.status(404).json({
      status: 'fail',
      message: error.message || 'Complaint not found',
    });
  }
};
