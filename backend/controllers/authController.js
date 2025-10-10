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

const createSuccessResponse = (message, data = null, statusCode = 200) => {
    const response = {
        success: true,
        message: message,
        data: data
    };
    if (data === null) {
        delete response.data;
    }
    return response;
};

const createErrorResponse = (message, error = null, statusCode = 500) => {
    const response = {
        success: false,
        message: message,
        error: error || message,
        data: null
    };
    return response;
};

export const register = async (req, res) => {
    try {
        if (!req.admin) {
            return res.status(403).json(
                createErrorResponse('Only authenticated admins can register new admins.', 'Permission denied')
            );
        }

        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json(
                createErrorResponse('All fields are required.', 'Missing required fields')
            );
        }

        const existing = await Admins.findOne({ email });
        if (existing) {
            return res.status(400).json(
                createErrorResponse('Email already in use.', 'Duplicate email')
            );
        }

        const newAdmin = await Admins.create({ username, email, password });
        newAdmin.password = undefined;

        res.status(201).json(
            createSuccessResponse('Admin registered successfully.', { admin: newAdmin }, 201)
        );
    } catch (err) {
        console.error('REGISTER ERROR:', err);
        res.status(500).json(
            createErrorResponse('Server error during registration', err.message)
        );
    }
};

export const login = async (req, res) => {
    try {
        console.log(req.body);
        console.log(0);

        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json(
                createErrorResponse('Email and password are required.', 'Missing credentials')
            );
        }
        console.log(1);

        const admin = await Admins.findOne({ email }).select('+password');
        if (!admin) {
            return res.status(401).json(
                createErrorResponse('Invalid email or password.', 'Authentication failed')
            );
        }
        console.log(2);

        const isMatch = await admin.isValidPassword(password);
        if (!isMatch) {
            return res.status(401).json(
                createErrorResponse('Invalid email or password.', 'Authentication failed')
            );
        }
        console.log(3);

        const token = signToken(admin);
        admin.password = undefined;

        res.status(200).json(
            createSuccessResponse('Login successful', {
                token,
                admin: {
                    _id: admin._id,
                    username: admin.username,
                    email: admin.email,
                },
            })
        );

    } catch (err) {
        console.error('LOGIN ERROR:', err);
        res.status(500).json(
            createErrorResponse('Server error during login', err.message)
        );
    }
};

export const getProfile = async (req, res) => {
    try {
        const admin = await Admins.findById(req.admin._id).select('-password -passwordResetToken -passwordResetExpires');
        res.status(200).json(
            createSuccessResponse('Profile retrieved successfully', { admin })
        );
    } catch (err) {
        console.error('GET PROFILE ERROR:', err);
        res.status(500).json(
            createErrorResponse('Server error while fetching profile', err.message)
        );
    }
};

export const getAllAdmins = async (req, res) => {
    try {
        const admins = await Admins.find().select('-password -passwordResetToken -passwordResetExpires');
        res.status(200).json({ success: true, data: { admins } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const allowed = ['username', 'email', 'password'];
        const updates = {};

        allowed.forEach((field) => {
            if (req.body[field]) updates[field] = req.body[field];
        });

        const admin = await Admins.findById(req.params?.id || req.admin?._id).select('+password');
        if (!admin) {
            return res
                .status(404)
                .json(createErrorResponse('Admin not found', 'Admin not found'));
        }

        // ✅ Skip email update if unchanged
        if (updates.email && updates.email === admin.email) {
            delete updates.email;
        }

        // ✅ Check for duplicate email before saving
        if (updates.email) {
            const existing = await Admins.findOne({ email: updates.email });
            if (existing && existing._id.toString() !== admin._id.toString()) {
                return res
                    .status(400)
                    .json(createErrorResponse('Email already in use', 'Duplicate email'));
            }
        }

        // ✅ Apply updates
        if (updates.username) admin.username = updates.username;
        if (updates.email) admin.email = updates.email;
        if (updates.password) admin.password = updates.password;

        await admin.save();
        admin.password = undefined;

        res
            .status(200)
            .json(createSuccessResponse('Profile updated successfully', { admin }));
    } catch (err) {
        console.error('UPDATE PROFILE ERROR:', err);

        // ✅ Handle duplicate key error gracefully
        if (err.code === 11000) {
            return res
                .status(400)
                .json(createErrorResponse('Email already in use', err.message));
        }

        res
            .status(500)
            .json(
                createErrorResponse('Server error while updating profile', err.message)
            );
    }
};


export const forgotPassword = async (req, res) => {
    try {
        const admin = await Admins.findOne({ email: req.body.email });
        if (!admin) {
            return res.status(404).json(
                createErrorResponse('This email is not registered', 'Email not found')
            );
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
            res.status(200).json(
                createSuccessResponse('Reset token sent to your email!')
            );
        } catch (err) {
            admin.passwordResetToken = undefined;
            admin.passwordResetExpires = undefined;
            await admin.save({ validateBeforeSave: false });
            console.error('FORGOT PASSWORD SEND EMAIL ERROR:', err);
            res.status(500).json(
                createErrorResponse('Error sending email. Try again later.', err.message)
            );
        }
    } catch (err) {
        console.error('FORGOT PASSWORD ERROR:', err);
        res.status(500).json(
            createErrorResponse('Server error during password reset', err.message)
        );
    }
};

export const resetPassword = async (req, res) => {
    try {
        const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const admin = await Admins.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() },
        }).select('+password');

        if (!admin) {
            return res.status(400).json(
                createErrorResponse('Token invalid or expired.', 'Invalid reset token')
            );
        }

        if (!req.body.password) {
            return res.status(400).json(
                createErrorResponse('Password is required.', 'Missing password')
            );
        }

        admin.password = req.body.password;
        admin.passwordResetToken = undefined;
        admin.passwordResetExpires = undefined;
        await admin.save();

        const token = signToken(admin);
        admin.password = undefined;

        res.status(200).json(
            createSuccessResponse('Password reset successfully', { token, admin })
        );
    } catch (err) {
        console.error('RESET PASSWORD ERROR:', err);
        res.status(500).json(
            createErrorResponse('Server error during password reset', err.message)
        );
    }
};

export const deleteAdmin = async (req, res) => {
    console.log('DELETE ADMIN REQ PARAMS:', req.params);

    try {
        const { id } = req.params;

        if (req.admin._id.toString() === id.toString()) {
            return res.status(400).json(
                createErrorResponse('You cannot delete your own account.', 'Self deletion not allowed')
            );
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json(
                createErrorResponse('Invalid admin ID', 'Invalid ID format')
            );
        }

        const removed = await Admins.findByIdAndDelete(id);
        if (!removed) {
            return res.status(404).json(
                createErrorResponse('Admin not found.', 'Admin not found')
            );
        }

        res.status(200).json(
            createSuccessResponse('Admin deleted successfully.')
        );
    } catch (err) {
        console.error('DELETE ADMIN ERROR:', err);
        res.status(500).json(
            createErrorResponse('Server error while deleting admin', err.message)
        );
    }
};

export const deleteMyAccount = async (req, res) => {
    try {
        // req.admin is set by protect middleware
        if (!req.admin || !req.admin._id) {
            return res.status(400).json({
                success: false,
                message: "No admin found in request (unauthorized or invalid token)",
            });
        }

        const deletedAdmin = await Admins.findByIdAndDelete(req.admin._id); // ✅ use Admins

        if (!deletedAdmin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found or already deleted",
            });
        }

        res.status(200).json({
            success: true,
            message: "Your account has been deleted successfully",
        });
    } catch (error) {
        console.error("Delete my account error:", error);
        res.status(500).json({
            success: false,
            message: "Server error while deleting account",
        });
    }
};


export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
        if (err) {
            return res.status(403).json({ message: "Invalid token." });
        }

        // Fetch the full admin from DB
        const admin = await Admins.findById(decoded.id).select('-password');
        if (!admin) {
            return res.status(404).json({ message: "Admin not found." });
        }

        req.admin = admin; // ✅ Correct field name
        next();
    });
};
