import { verifyOtpSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';
export const verifyOtp = async (req, res) => {
    try {
        const body = verifyOtpSchema.parse(req.body);
        const data = await authService.verifyOtp(body.email, body.otp, body.purpose);
        res.status(200).json({
            status: 'success',
            message: `OTP verified successfully for ${body.purpose}`,
            data,
        });
    }
    catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message || 'OTP verification failed',
        });
    }
};
