import { Request, Response } from 'express';
import { signupSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';

export const signup = async (req: Request, res: Response) => {
  try {
    const body = signupSchema.parse(req.body);
    const data = await authService.signup(body.name, body.email, body.password);
    
    res.status(201).json({
      status: 'success',
      message: 'User registered successfully. An OTP has been sent to your email.',
      data,
    });
  } catch (error: any) {
    res.status(error.name === 'ZodError' ? 400 : 400).json({
      status: 'fail',
      message: error.message || 'Signup failed',
      error: error.name === 'ZodError' ? error.format() : undefined,
    });
  }
};
