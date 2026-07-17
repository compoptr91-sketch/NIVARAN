import { Request, Response, NextFunction } from 'express';
import { verifyToken } from './token.util.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    role: string;
    department?: string | null;
  };
}

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const token = req.cookies?.authorization;

  if (!token) {
    return res.status(401).json({
      status: 'fail',
      message: 'Unauthorized. Session token is missing.',
    });
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 'fail',
      message: 'Unauthorized. Session token has expired or is invalid.',
    });
  }
};
