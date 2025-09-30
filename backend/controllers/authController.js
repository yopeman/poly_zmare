import Admin from '../models/admins.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
const signToken = (user) => {
    return jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });
};

export const register = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'username, email and password are required.' });
        }

        const existing = await Admin.findOne({ email });
        if (existing) return res.status(400).json({ error: 'Email already in use.' });

        const newAdmin = await Admin.create({ username, email, password, role });
        newAdmin.password = undefined;
        res.status(201).json({ status: 'success', data: { admin: newAdmin } });
    } catch (err) {
        console.error('REGISTER ERROR:', err);
        res.status(500).json({ error: 'Server error during registration.' });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Please provide email and password.' });

        const user = await Admin.findOne({ email }).select('+password');
        if (!user || !(await user.correctPassword(password, user.password))) {
            return res.status(401).json({ error: 'Incorrect email or password.' });
        }

        const token = signToken(user);
        user.password = undefined;
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

        res.status(200).json({ status: 'success', token, user: { _id: user._id, username: user.username, email: user.email, role: user.role } });
    } catch (err) {
        console.error('LOGIN ERROR:', err);
        res.status(500).json({ error: 'Server error while logging in.' });
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await Admin.findById(req.user._id).select('-password -passwordResetToken -passwordResetExpires');
        res.status(200).json({ status: 'success', user });
    } catch (err) {
        console.error('GET PROFILE ERROR:', err);
        res.status(500).json({ error: 'Server error.' });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const updates = {};
        const allowed = ['username', 'email', 'password'];

        allowed.forEach((field) => {
            if (req.body[field]) updates[field] = req.body[field];
        });

        if (updates.password) {
            const user = await Admin.findById(req.user._id).select('+password');
            user.username = updates.username || user.username;
            user.email = updates.email || user.email;
            user.password = updates.password;
            await user.save();
            user.password = undefined;
            return res.status(200).json({ status: 'success', user });
        } else {
            const updated = await Admin.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password');
            return res.status(200).json({ status: 'success', user: updated });
        }
    } catch (err) {
        console.error('UPDATE PROFILE ERROR:', err);
        res.status(500).json({ error: 'Server error while updating profile.' });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const user = await Admin.findOne({ email: req.body.email });
        if (!user) {
            return res.status(200).json({ message: 'If a user with this email exists, we will send a link to reset.' });
        }

        const resetToken = user.createPasswordResetToken();
        await user.save({ validateBeforeSave: false });

        const resetURL = `${process.env.FRONTEND_URL || 'http://polyzmare.com'}/reset-password/${resetToken}`;
        const message = `Hello!\n\nForgot your password? Submit a PATCH request with your new password to: ${resetURL}.\nIf you didn't forget your password, please ignore this email!`;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Your password reset token (valid for 10 min)',
                message,
            });

            return res.status(200).json({ status: 'success', message: 'Token sent to email!' });
        } catch (err) {
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;
            await user.save({ validateBeforeSave: false });
            console.error('FORGOT PASSWORD SEND EMAIL ERROR', err);
            return res.status(500).json({ error: 'There was an error sending the email. Try again later.' });
        }
    } catch (err) {
        console.error('FORGOT PASSWORD ERROR', err);
        res.status(500).json({ error: 'Server error.' });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const user = await Admin.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() },
        }).select('+password');

        if (!user) {
            return res.status(400).json({ error: 'Token is invalid or has expired.' });
        }

        if (!req.body.password) return res.status(400).json({ error: 'Please provide a new password.' });

        user.password = req.body.password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        const token = signToken(user);
        user.password = undefined;
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

        res.status(200).json({
            status: 'success',
            token,
            user: { _id: user._id, username: user.username, email: user.email, role: user.role },
        });
    } catch (err) {
        console.error('RESET PASSWORD ERROR:', err);
        res.status(500).json({ error: 'Server error while resetting password.' });
    }
};

export const deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.user._id.toString() === id) {
            return res.status(400).json({ error: 'You cannot delete your own account.' });
        }

        const removed = await Admin.findByIdAndDelete(id);
        if (!removed) return res.status(404).json({ error: 'Admin not found.' });

        res.status(200).json({ status: 'success', message: 'Admin deleted.' });
    } catch (err) {
        console.error('DELETE ADMIN ERROR:', err);
        res.status(500).json({ error: 'Server error while deleting admin.' });
    }
};
