import { Request, Response } from 'express';

export const logout = async (req: Request, res: Response) => {
  res.clearCookie('authorization', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
  });
  
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully',
  });
};
