import jwt from 'jsonwebtoken';
import Admins from '../models/admins.js';

const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        } 
        // else if (req.cookies && req.cookies.token) {
        //     token = req.cookies.token;
        // }

        if (!token) {
            return res.status(401).json({ error: 'You are not logged in (token missing).' });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const currentUser = await Admins.findById(decoded.id).select('+password');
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

        req.admin = currentUser; // attach admin user
        next();
    } catch (err) {
        console.error('AUTH PROTECT ERROR', err);
        return res.status(401).json({ message: 'Authentication failed.', error: err.message });
    }
};

export default protect;