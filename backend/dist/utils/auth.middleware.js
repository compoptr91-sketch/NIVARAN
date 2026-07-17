import { verifyToken } from './token.util.js';
export const authMiddleware = (req, res, next) => {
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
    }
    catch (error) {
        return res.status(401).json({
            status: 'fail',
            message: 'Unauthorized. Session token has expired or is invalid.',
        });
    }
};
