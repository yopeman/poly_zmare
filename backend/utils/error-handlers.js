import fs from 'fs/promises';

class AppError extends Error {
    constructor(message, statusCode = 500, errorCode = null, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.details = details;
        this.isOperational = true;
        this.timestamp = new Date().toISOString();
        
        Error.captureStackTrace(this, this.constructor);
    }
}

class ResponseHandler {
    static success(res, data = null, message = 'Success', statusCode = 200) {
        const response = {
            success: true,
            message,
            status: statusCode,
            timestamp: new Date().toISOString(),
        };

        if (data !== null) {
            response.data = data;
        }

        return res.status(statusCode).json(response);
    }

    static error(res, error) {
        const statusCode = error.statusCode || 500;
        const response = {
            success: false,
            message: error.message || 'Internal Server Error',
            error: error.name || 'ServerError',
            status: statusCode,
            timestamp: new Date().toISOString(),
            data: null
        };

        // Add error code if available
        if (error.errorCode) {
            response.errorCode = error.errorCode;
        }

        // Add details in development
        if (process.env.NODE_ENV === 'development' && error.details) {
            response.details = error.details;
        }

        // Add stack trace in development
        if (process.env.NODE_ENV === 'development') {
            response.stack = error.stack;
        }

        return res.status(statusCode).json(response);
    }

    static created(res, data = null, message = 'Resource created successfully') {
        return this.success(res, data, message, 201);
    }

    static noContent(res, message = 'No content') {
        return this.success(res, null, message, 204);
    }

    static badRequest(res, message = 'Bad Request', errorCode = 'BAD_REQUEST') {
        const error = new AppError(message, 400, errorCode);
        return this.error(res, error);
    }

    static unauthorized(res, message = 'Unauthorized', errorCode = 'UNAUTHORIZED') {
        const error = new AppError(message, 401, errorCode);
        return this.error(res, error);
    }

    static forbidden(res, message = 'Forbidden', errorCode = 'FORBIDDEN') {
        const error = new AppError(message, 403, errorCode);
        return this.error(res, error);
    }

    static notFound(res, message = 'Resource not found', errorCode = 'NOT_FOUND') {
        const error = new AppError(message, 404, errorCode);
        return this.error(res, error);
    }

    static conflict(res, message = 'Resource already exists', errorCode = 'CONFLICT') {
        const error = new AppError(message, 409, errorCode);
        return this.error(res, error);
    }

    static validationError(res, message = 'Validation failed', details = null) {
        const error = new AppError(message, 422, 'VALIDATION_ERROR', details);
        return this.error(res, error);
    }

    static tooManyRequests(res, message = 'Too many requests', errorCode = 'RATE_LIMIT_EXCEEDED') {
        const error = new AppError(message, 429, errorCode);
        return this.error(res, error);
    }

    static serverError(res, message = 'Internal server error', errorCode = 'INTERNAL_SERVER_ERROR') {
        const error = new AppError(message, 500, errorCode);
        return this.error(res, error);
    }
}

// Log error to file
async function logError(error) {
    try {
        const logEntry = {
            timestamp: new Date().toISOString(),
            message: error.message,
            name: error.name,
            statusCode: error.statusCode,
            errorCode: error.errorCode,
            stack: error.stack,
            url: error.url || 'N/A',
            method: error.method || 'N/A',
            userAgent: error.userAgent || 'N/A',
            ip: error.ip || 'N/A'
        };

        await fs.writeFile(
            'error.log', 
            JSON.stringify(logEntry) + ',\n', 
            { flag: 'a' }
        );
    } catch (logError) {
        console.error('Failed to write error log:', logError);
    }
}

// Global error handler middleware
const errorHandler = async (err, req, res, next) => {
    console.log(0);
    console.log(err);
    console.log(0);
    
    let error = err;

    // Log the error
    console.error('Error:', {
        message: error.message,
        stack: error.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });

    // Add request context to error for logging
    error.url = req.originalUrl;
    error.method = req.method;
    error.userAgent = req.get('User-Agent');
    error.ip = req.ip;

    // Log to file (async, don't wait for it)
    logError(error).catch(console.error);

    // Handle specific error types
    if (error.name === 'ValidationError') {
        // Mongoose validation error
        const details = Object.values(error.errors).map(e => ({
            field: e.path,
            message: e.message,
            value: e.value
        }));
        error = new AppError('Validation failed', 422, 'VALIDATION_ERROR', details);
    } else if (error.name === 'CastError') {
        // Mongoose cast error (invalid ObjectId)
        error = new AppError('Invalid resource ID', 400, 'INVALID_ID');
    } else if (error.code === 11000) {
        // MongoDB duplicate key error
        const field = Object.keys(error.keyValue)[0];
        error = new AppError(
            `${field} already exists`, 
            409, 
            'DUPLICATE_ENTRY', 
            { field, value: error.keyValue[field] }
        );
    } else if (error.name === 'JsonWebTokenError') {
        error = new AppError('Invalid token', 401, 'INVALID_TOKEN');
    } else if (error.name === 'TokenExpiredError') {
        error = new AppError('Token expired', 401, 'TOKEN_EXPIRED');
    } else if (!error.statusCode) {
        // Generic server error
        error = new AppError(
            'Internal server error', 
            500, 
            'INTERNAL_SERVER_ERROR'
        );
    }

    ResponseHandler.error(res, error);
};

// 404 handler middleware
const notFoundHandler = (req, res, next) => {
    const error = new AppError(
        `Route not found: ${req.method} ${req.originalUrl}`,
        404,
        'ROUTE_NOT_FOUND',
        { path: req.originalUrl, method: req.method }
    );
    next(error);
};

// Async error wrapper (to avoid try-catch in every controller)
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Create error utility
const createError = (message, statusCode = 500, errorCode = null, details = null) => {
    return new AppError(message, statusCode, errorCode, details);
};

export {
    AppError,
    ResponseHandler,
    errorHandler,
    notFoundHandler,
    asyncHandler,
    createError
};