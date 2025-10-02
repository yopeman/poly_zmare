import jwt from 'jsonwebtoken';
import Admins from '../models/admins.js';

const createErrorResponse = (message, error = null) => {
    return {
        success: false,
        message: message,
        error: error || message,
        data: null
    };
};

const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json(
                createErrorResponse('You are not logged in', 'Token missing')
            );
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await Admins.findById(decoded.id).select('+password');
        if (!currentUser) {
            return res.status(401).json(
                createErrorResponse('The user belonging to this token no longer exists.', 'User not found')
            );
        }

        if (currentUser.passwordChangedAt) {
            const changedTimestamp = parseInt(currentUser.passwordChangedAt.getTime() / 1000, 10);
            if (decoded.iat < changedTimestamp) {
                return res.status(401).json(
                    createErrorResponse('User recently changed password. Please log in again.', 'Token expired due to password change')
                );
            }
        }

        req.admin = currentUser;
        next();
    } catch (err) {
        console.error('AUTH PROTECT ERROR', err);
        return res.status(401).json(
            createErrorResponse('Authentication failed.', err.message)
        );
    }
};

export default protect;