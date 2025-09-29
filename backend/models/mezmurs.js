import mongoose from "mongoose";

const mezmursSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true, // Trim whitespace
    },
    zemary: {
        type: String,
        required: true,
        trim: true // Trim whitespace
    },
    poemType: {
        type: String,
        required: true,
        enum: {
            values: ['markdown', 'image'], // Restrict to valid types
            message: 'poemType must be either "markdown" or "image".'
        }
    },
    poemContent: {
        type: String,
        required: true,
        trim: true // Trim whitespace
    },
    imagePublicKey: {
        type: String,
        required: true,
        unique: true, // Ensure imagePublicKey is unique
    },
    audioUrl: {
        type: String,
        required: true
    },
    audioPublicKey: {
        type: String,
        required: true,
        unique: true, // Ensure audioPublicKey is unique
    },
    searchCount: {
        type: Number,
        default: 0,
        min: [0, 'searchCount cannot be negative.'] // Ensure searchCount is not negative
    }
}, { timestamps: true }); // Automatically manage createdAt and updatedAt

const Mezmurs = mongoose.model('Mezmurs', mezmursSchema);

export default Mezmurs;