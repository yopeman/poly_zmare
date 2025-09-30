import Mezmurs from '../models/mezmurs.js';

// Response helper function
const sendResponse = (res, success, message, data = null, error = null, statusCode = 200) => {
    const response = {
        success,
        message,
        data,
        ...(error && { error })
    };
    return res.status(statusCode).json(response);
};

// POST /api/mezmurs - Create new mezmur (Auth required)
export const createMezmur = async (req, res) => {
    try {
        const { title, zemary, poemType, poemContent, imagePublicKey, audioUrl, audioPublicKey } = req.body;

        // Check for duplicate public keys
        const existingMezmur = await Mezmurs.findOne({
            $or: [
                { imagePublicKey },
                { audioPublicKey }
            ]
        });

        if (existingMezmur) {
            return sendResponse(
                res, 
                false, 
                "A mezmur with this image or audio public key already exists", 
                null, 
                "Duplicate public key", 
                400
            );
        }

        const newMezmur = new Mezmurs({
            title,
            zemary,
            poemType,
            poemContent,
            imagePublicKey,
            audioUrl,
            audioPublicKey
        });

        const savedMezmur = await newMezmur.save();

        return sendResponse(
            res,
            true,
            "Mezmur created successfully",
            savedMezmur,
            null,
            201
        );

    } catch (error) {
        console.error("Create mezmur error:", error);
        
        if (error.name === 'ValidationError') {
            const errorMessages = Object.values(error.errors).map(err => err.message).join(', ');
            return sendResponse(
                res,
                false,
                errorMessages,
                null,
                "Validation failed",
                400
            );
        }

        return sendResponse(
            res,
            false,
            "Failed to create mezmur",
            null,
            "Internal server error",
            500
        );
    }
};

// PUT /api/mezmurs/:id - Update mezmur (Auth required)
export const updateMezmur = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // Don't allow updating searchCount via this endpoint
        delete updateData.searchCount;

        const updatedMezmur = await Mezmurs.findByIdAndUpdate(
            id,
            updateData,
            { 
                new: true,
                runValidators: true
            }
        );

        if (!updatedMezmur) {
            return sendResponse(
                res,
                false,
                "The requested mezmur was not found",
                null,
                "Mezmur not found",
                404
            );
        }

        return sendResponse(
            res,
            true,
            "Mezmur updated successfully",
            updatedMezmur
        );

    } catch (error) {
        console.error("Update mezmur error:", error);
        
        if (error.name === 'ValidationError') {
            const errorMessages = Object.values(error.errors).map(err => err.message).join(', ');
            return sendResponse(
                res,
                false,
                errorMessages,
                null,
                "Validation failed",
                400
            );
        }

        if (error.name === 'CastError') {
            return sendResponse(
                res,
                false,
                "Please provide a valid mezmur ID",
                null,
                "Invalid ID format",
                400
            );
        }

        return sendResponse(
            res,
            false,
            "Failed to update mezmur",
            null,
            "Internal server error",
            500
        );
    }
};

// DELETE /api/mezmurs/:id - Delete mezmur (Auth required)
export const deleteMezmur = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedMezmur = await Mezmurs.findByIdAndDelete(id);

        if (!deletedMezmur) {
            return sendResponse(
                res,
                false,
                "The requested mezmur was not found",
                null,
                "Mezmur not found",
                404
            );
        }

        return sendResponse(
            res,
            true,
            "Mezmur deleted successfully",
            { id: deletedMezmur._id }
        );

    } catch (error) {
        console.error("Delete mezmur error:", error);
        
        if (error.name === 'CastError') {
            return sendResponse(
                res,
                false,
                "Please provide a valid mezmur ID",
                null,
                "Invalid ID format",
                400
            );
        }

        return sendResponse(
            res,
            false,
            "Failed to delete mezmur",
            null,
            "Internal server error",
            500
        );
    }
};

// GET /api/mezmurs/search - Search mezmurs (No auth required)
export const searchMezmurs = async (req, res) => {
    try {
        const { query = '', limit = 25, page = 1 } = req.query;
        
        const limitNum = parseInt(limit);
        const pageNum = parseInt(page);
        const offset = (pageNum - 1) * limitNum;

        // Build search filter
        let filter = {};
        if (query && query.trim() !== '') {
            filter = {
                $or: [
                    { title: { $regex: query, $options: 'i' } },
                    { zemary: { $regex: query, $options: 'i' } },
                    { poemContent: { $regex: query, $options: 'i' } }
                ]
            };
        }

        // Execute search with pagination
        const [mezmurs, totalCount] = await Promise.all([
            Mezmurs.find(filter)
                .select('-__v')
                .sort({ searchCount: -1, title: 1 })
                .skip(offset)
                .limit(limitNum),
            Mezmurs.countDocuments(filter)
        ]);

        // Increment search count for found mezmurs if query is provided
        if (query && query.trim() !== '' && mezmurs.length > 0) {
            const mezmurIds = mezmurs.map(mezmur => mezmur._id);
            await Mezmurs.updateMany(
                { _id: { $in: mezmurIds } },
                { $inc: { searchCount: 1 } }
            );
        }

        const totalPages = Math.ceil(totalCount / limitNum);

        return sendResponse(
            res,
            true,
            `Found ${mezmurs.length} mezmurs`,
            {
                mezmurs,
                pagination: {
                    currentPage: pageNum,
                    totalPages,
                    totalCount,
                    hasNext: pageNum < totalPages,
                    hasPrev: pageNum > 1,
                    limit: limitNum
                }
            }
        );

    } catch (error) {
        console.error("Search mezmurs error:", error);
        
        return sendResponse(
            res,
            false,
            "Failed to search mezmurs",
            null,
            "Internal server error",
            500
        );
    }
};

// GET /api/mezmurs/:id - Get mezmur by ID (No auth required)
export const getMezmurById = async (req, res) => {
    try {
        const { id } = req.params;

        const mezmur = await Mezmurs.findById(id).select('-__v');

        if (!mezmur) {
            return sendResponse(
                res,
                false,
                "The requested mezmur was not found",
                null,
                "Mezmur not found",
                404
            );
        }

        return sendResponse(
            res,
            true,
            "Mezmur retrieved successfully",
            mezmur
        );

    } catch (error) {
        console.error("Get mezmur by ID error:", error);
        
        if (error.name === 'CastError') {
            return sendResponse(
                res,
                false,
                "Please provide a valid mezmur ID",
                null,
                "Invalid ID format",
                400
            );
        }

        return sendResponse(
            res,
            false,
            "Failed to retrieve mezmur",
            null,
            "Internal server error",
            500
        );
    }
};