import { resendOtpSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';
export const resendOtp = async (req, res) => {
    try {
        const body = resendOtpSchema.parse(req.body);
        await authService.resendOtp(body.email, body.purpose);
        res.status(200).json({
            status: 'success',
            message: 'A fresh OTP has been sent to your email.',
        });
    }
    catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message || 'OTP resend failed',
        });
    }
};
