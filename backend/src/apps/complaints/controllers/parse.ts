import { Response } from 'express';
import { AuthenticatedRequest } from '../../../utils/auth.middleware.js';
import { complaintsService } from '../services/complaints.service.js';
import { uploadFile } from '../../../utils/storage.util.js';

export const parseComplaint = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId!;

    if (!req.file) {
      return res.status(400).json({
        status: 'fail',
        message: 'No file uploaded. Please upload an image, PDF, or audio file.',
      });
    }

    const { buffer, mimetype, originalname } = req.file;

    // Upload file to storage first
    const fileUrl = await uploadFile(buffer, originalname, mimetype);

    // Parse file using AI
    const result = await complaintsService.parseFile(userId, fileUrl, buffer, mimetype, originalname);

    res.status(200).json({
      status: 'success',
      message: 'File parsed successfully. Please review and submit the complaint.',
      data: result,
    });
  } catch (error: any) {
    const isLimitError = error.message?.startsWith('LIMIT_EXCEEDED:');
    res.status(isLimitError ? 403 : 400).json({
      status: 'fail',
      message: error.message || 'File parsing failed',
    });
  }
};
