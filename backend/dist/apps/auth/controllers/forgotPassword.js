import { forgotPasswordSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';
export const forgotPassword = async (req, res) => {
    try {
        const body = forgotPasswordSchema.parse(req.body);
        const data = await authService.forgotPassword(body.email);
        res.status(200).json({
            status: 'success',
            message: 'Password reset OTP has been sent to your email.',
            data,
        });
    }
    catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message || 'Forgot password request failed',
        });
    }
};
