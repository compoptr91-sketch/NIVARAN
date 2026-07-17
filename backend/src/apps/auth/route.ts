import { Router } from 'express';
import { signup } from './controllers/signup.js';
import { verifyOtp } from './controllers/verifyOtp.js';
import { resendOtp } from './controllers/resendOtp.js';
import { login } from './controllers/login.js';
import { forgotPassword } from './controllers/forgotPassword.js';
import { resetPassword } from './controllers/resetPassword.js';
import { me } from './controllers/me.js';
import { logout } from './controllers/logout.js';
import { authMiddleware } from '../../utils/auth.middleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', authMiddleware, me);
router.post('/logout', logout);

export default router;
