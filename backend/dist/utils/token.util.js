import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
export const generateToken = (payload) => {
    return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '1d' });
};
export const verifyToken = (token) => {
    return jwt.verify(token, config.JWT_SECRET);
};
