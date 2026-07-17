import { Response } from 'express';
import { AuthenticatedRequest } from '../../../utils/auth.middleware.js';
import { authService } from '../services/auth.service.js';

export const me = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    if (!userId) {
      return res.status(401).json({
        status: 'fail',
        message: 'Unauthorized',
      });
    }

    const user = await authService.getMe(userId, role);
    res.status(200).json({
      status: 'success',
      message: 'Active profile retrieved',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          verified: user.verified,
          uploadLimit: user.uploadLimit,
          searchLimit: user.searchLimit,
          uploadsUsed: user.uploadsUsed,
          searchesUsed: user.searchesUsed,
        },
      },
    });
  } catch (error: any) {
    res.status(401).json({
      status: 'fail',
      message: error.message || 'Verification failed',
    });
  }
};
