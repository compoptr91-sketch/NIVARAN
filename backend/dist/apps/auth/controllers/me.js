import { authService } from '../services/auth.service.js';
export const me = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                status: 'fail',
                message: 'Unauthorized',
            });
        }
        const user = await authService.getMe(userId);
        res.status(200).json({
            status: 'success',
            message: 'Active profile retrieved',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    verified: user.verified,
                    uploadLimit: user.uploadLimit,
                    searchLimit: user.searchLimit,
                    uploadsUsed: user.uploadsUsed,
                    searchesUsed: user.searchesUsed,
                },
            },
        });
    }
    catch (error) {
        res.status(401).json({
            status: 'fail',
            message: error.message || 'Verification failed',
        });
    }
};
