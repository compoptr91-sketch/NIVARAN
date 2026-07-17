import { Request, Response } from 'express';
import { forgotPasswordSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const body = forgotPasswordSchema.parse(req.body);
    const data = await authService.forgotPassword(body.email);
    
    res.status(200).json({
      status: 'success',
      message: 'Password reset OTP has been sent to your email.',
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      status: 'fail',
      message: error.message || 'Forgot password request failed',
    });
  }
};
