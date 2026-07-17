import { Request, Response } from 'express';
import { resetPasswordSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const body = resetPasswordSchema.parse(req.body);
    await authService.resetPassword(body.email, body.newPassword);
    
    res.status(200).json({
      status: 'success',
      message: 'Password has been reset successfully. You can now login.',
    });
  } catch (error: any) {
    res.status(400).json({
      status: 'fail',
      message: error.message || 'Password reset failed',
    });
  }
};

