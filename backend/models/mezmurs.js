import mongoose from "mongoose";

const mezmursSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true, // Trim whitespace
        maxlength: [100, 'Title cannot exceed 100 characters.'] // Limit title length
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
    audioUrl: {
        type: String,
        required: true,
        validate: {
            validator: function(v) {
                return /^(https?:\/\/.*\.(?:mp3|wav|ogg))$/i.test(v); // Validate audio URL format
            },
            message: props => `${props.value} is not a valid audio URL!`
        }
    },
    searchCount: {
        type: Number,
        default: 0,
        min: [0, 'searchCount cannot be negative.'] // Ensure searchCount is not negative
    }
}, { timestamps: true }); // Automatically manage createdAt and updatedAt

const Mezmurs = mongoose.model('Mezmurs', mezmursSchema);

export default Mezmurs;