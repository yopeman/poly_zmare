import Admins from '../models/admins.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const signToken = (admin) => {
    return jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });
};

export const register = async (req, res) => {
    try {
        if (!req.admin) {
            return res.status(403).json({
                success: false,
                error: err.message,
                message: 'Only authenticated admins can register new admins.'
            });
        }

        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const existing = await Admins.findOne({ email });
        if (existing) return res.status(400).json({
            success: false,
            message: "Email already in use."
        });

        const newAdmin = await Admins.create({ username, email, password });
        newAdmin.password = undefined;

        res.status(201).json({
            status: 'success',
            message: 'Admin registered successfully.',
            data: { admin: newAdmin },
        });
    } catch (err) {
        console.error('REGISTER ERROR:', err);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: err.message
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: err.message,
                message: "Email and password are required."
            });
        }

        const admin = await Admins.findOne({ email }).select('+password');
        if (!admin) return res.status(401).json({ message: 'Invalid email or password.' });

        const isMatch = await admin.isValidPassword(password);
        if (!isMatch) return res.status(401).json({
            success: false,
            message: "Invalid email or password."
        });

        const token = signToken(admin);
        delete admin.password;

        // res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

        res.status(200).json({ status: 'success', token, admin });
    } catch (err) {
        console.error('LOGIN ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};

export const getProfile = async (req, res) => {
    try {
        const admin = await Admins.findById(req.admin._id).select('-password -passwordResetToken -passwordResetExpires');
        res.status(200).json({ status: 'success', admin });
    } catch (err) {
        console.error('GET PROFILE ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const updates = {};
        const allowed = ['username', 'email', 'password'];

        allowed.forEach((field) => {
            if (req.body[field]) updates[field] = req.body[field];
        });

        const admin = await Admins.findById(req.admin._id).select('+password');
        if (!admin) return res.status(404).json({
            success: false,
            meesage: 'Admin not found',
            error: err.message
        });

        if (updates.username) admin.username = updates.username;
        if (updates.email) admin.email = updates.email;
        if (updates.password) admin.password = updates.password;

        await admin.save();
        admin.password = undefined;

        res.status(200).json({ status: 'success', admin });
    } catch (err) {
        console.error('UPDATE PROFILE ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const admin = await Admins.findOne({ email: req.body.email });
        if (!admin) {
            return res.status(500).json({
                success: false,
                message: 'This email is not registered'
            });
        }

        const resetToken = admin.createPasswordResetToken();
        await admin.save({ validateBeforeSave: false });

        const resetURL = `${process.env.BASE_URL || 'https://poly-zmare.com'}/reset-password/${resetToken}`;
        const message = `Forgot your password? Click here to reset: ${resetURL}\nThis token is valid for 10 minutes.`;

        try {
            await sendEmail({
                email: admin.email,
                subject: 'Password Reset',
                message,
            });
            res.status(200).json({ status: 'success', message: 'Reset token sent to email!' });
        } catch (err) {
            admin.passwordResetToken = undefined;
            admin.passwordResetExpires = undefined;
            await admin.save({ validateBeforeSave: false });
            console.error('FORGOT PASSWORD SEND EMAIL ERROR:', err);
            res.status(500).json({ error: 'Error sending email. Try again later.' });
        }
    } catch (err) {
        console.error('FORGOT PASSWORD ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const admin = await Admins.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() },
        }).select('+password');

        if (!admin) return res.status(400).json({ error: 'Token invalid or expired.' });
        if (!req.body.password) return res.status(400).json({ error: 'Password is required.' });

        admin.password = req.body.password;
        admin.passwordResetToken = undefined;
        admin.passwordResetExpires = undefined;
        await admin.save();

        const token = signToken(admin);
        admin.password = undefined;

        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
        res.status(200).json({ status: 'success', token, admin });
    } catch (err) {
        console.error('RESET PASSWORD ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};

export const deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(req.admin._id.toString());
        
        if (req.admin._id.toString() === id.toString()) {
            return res.status(400).json({ error: 'You cannot delete your own account.' });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid admin ID" });
        }

        const removed = await Admins.findByIdAndDelete(id);
        if (!removed) return res.status(404).json({ error: 'Admin not found.' });

        res.status(200).json({ status: 'success', message: 'Admin deleted successfully.' });
    } catch (err) {
        console.error('DELETE ADMIN ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};

export const deleteMyAccount = async (req, res) => {
    try {
        const removed = await Admins.findByIdAndDelete(req.admin._id);
        if (!removed) return res.status(404).json({ error: 'Admin not found.' });

        res.status(200).json({ status: 'success', message: 'Admin deleted successfully.' });
    } catch (err) {
        console.error('DELETE ADMIN ERROR:', err);
        res.status(500).json({ error: err.message });
    }
};