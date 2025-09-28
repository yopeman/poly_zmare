import mongoose from "mongoose";
import bcrypt from "bcrypt";

const adminSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,   // Trim whitespace
        minlength: [3, 'Username must be at least 3 characters long.'],
        maxlength: [30, 'Username cannot exceed 30 characters.']
    },
    email: {
        type: String,
        required: true,
        unique: true, // Ensure email is unique
        match: [/.+\@.+\..+/, 'Please enter a valid email address.'], // Email format validation
    },
    password: {
        type: String,
        required: true,
        minlength: [6, 'Password must be at least 6 characters long.'],
    }
}, { timestamps: true }); // Automatically manage createdAt and updatedAt fields

// Pre-save hook to hash the password
adminSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next(); // Only hash the password if it has been modified

    try {
        const salt = await bcrypt.genSalt(12); // Generate salt
        this.password = await bcrypt.hash(this.password, salt); // Hash the password
        next();
    } catch (error) {
        next(error); // Pass error to the next middleware
    }
});

// Method to compare password
adminSchema.methods.isValidPassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

const Admins = mongoose.model('Admins', adminSchema);

export default Admins;