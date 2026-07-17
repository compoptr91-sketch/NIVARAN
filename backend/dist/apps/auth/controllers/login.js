import { loginSchema } from '../dtos/auth.dto.js';
import { authService } from '../services/auth.service.js';
export const login = async (req, res) => {
    try {
        const body = loginSchema.parse(req.body);
        const { token, user } = await authService.login(body.email, body.password);
        // Set cookie settings: httpOnly, secure, sameSite: 'none'
        res.cookie('authorization', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: 24 * 60 * 60 * 1000, // 1 day
        });
        res.status(200).json({
            status: 'success',
            message: 'Logged in successfully',
            data: { user },
        });
    }
    catch (error) {
        res.status(401).json({
            status: 'fail',
            message: error.message || 'Login failed',
        });
    }
};
