import jwt from 'jsonwebtoken';
import Admin from '../models/admins.js';

export const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({ error: 'You are not logged in (token missing).' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await Admin.findById(decoded.userId).select('+password');
        if (!currentUser) {
            return res.status(401).json({ error: 'The user belonging to this token no longer exists.' });
        }

        // Optional: Check if user changed password after token issued
        if (currentUser.passwordChangedAt) {
            const changedTimestamp = parseInt(currentUser.passwordChangedAt.getTime() / 1000, 10);
            if (decoded.iat < changedTimestamp) {
                return res.status(401).json({ error: 'User recently changed password. Please log in again.' });
            }
        }

        req.user = currentUser; // attach user
        next();
    } catch (err) {
        console.error('AUTH PROTECT ERROR', err);
        return res.status(401).json({ error: 'Authentication failed.' });
    }
};

export const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'You do not have permission to perform this action.' });
        }
        next();
    };
};
