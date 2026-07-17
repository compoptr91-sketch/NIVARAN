import { Response } from 'express';
import multer from 'multer';
import { AuthenticatedRequest } from '../../../utils/auth.middleware.js';
import { complaintsService } from '../services/complaints.service.js';
import { uploadFile } from '../../../utils/storage.util.js';
import { ROLES } from '../../../constants/index.js';

// Multer for department report file uploads (stored in-memory)
const reportUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'image/jpeg', 'image/png', 'image/webp',
      'application/pdf',
      'audio/mpeg', 'audio/wav',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  },
});

export const reportUploadMiddleware = reportUpload.array('files', 5);

export const submitReport = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId!;
    const role = req.user?.role!;
    const department = req.user?.department;
    const complaintId = parseInt(req.params.id as string, 10);

    if (isNaN(complaintId)) {
      return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });
    }

    // Only OFFICER and ADMIN can submit reports
    if (role === ROLES.USER) {
      return res.status(403).json({ status: 'fail', message: 'Access denied' });
    }

    const { reportText } = req.body;
    if (!reportText?.trim()) {
      return res.status(400).json({ status: 'fail', message: 'Report text is required' });
    }

    // Handle uploaded files
    const files = (req as any).files as Express.Multer.File[] | undefined;
    const departmentFileUrls: string[] = [];

    if (files && files.length > 0) {
      for (const file of files) {
      const url = await uploadFile(file.buffer, file.originalname, file.mimetype);
        departmentFileUrls.push(url);
      }
    }

    const updated = await complaintsService.submitDepartmentReport(
      userId,
      role,
      department,
      complaintId,
      reportText.trim(),
      departmentFileUrls
    );

    res.status(200).json({
      status: 'success',
      message: 'Enquiry report submitted. Complaint marked as Pending Admin Review.',
      data: { complaint: updated },
    });
  } catch (error: any) {
    res.status(400).json({
      status: 'fail',
      message: error.message || 'Failed to submit report',
    });
  }
};
