import mongoose from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";

const adminSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long.'],
        maxlength: [30, 'Username cannot exceed 30 characters.']
    },
    email: {
        type: String,
        required: true,
        unique: true,
        match: [/.+\@.+\..+/, 'Please enter a valid email address.'],
    },
    password: {
        type: String,
        required: true,
        minlength: [4, 'Password must be at least 6 characters long.'],
    },
    passwordResetToken: String,
    passwordResetExpires: Date,
}, { timestamps: true });

// 🔐 Hash password before save
adminSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password
adminSchema.methods.isValidPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// Generate reset token
adminSchema.methods.createPasswordResetToken = function () {
    const resetToken = crypto.randomBytes(32).toString('hex');
    this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    return resetToken;
};

const Admins = mongoose.model('Admins', adminSchema);
(async () => {
    const existing = await Admins.findOne();
    if (!existing) {
        await Admins.create({
            username: 'Admin',
            email: 'admin@polyzmare.com',
            password: '0000'
        });
    }
})();


export default Admins;
