const { body, validationResult } = require('express-validator');

// Middleware to check validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        // Map errors to remove any extra properties (e.g., 'type') and normalize field name to 'path'
        const mapped = errors.array().map(err => ({
            msg: err.msg,
            path: err.param,
            location: err.location,
            value: err.value,
        }));
        return res.status(400).json({
            success: false,
            message: 'Validation errors',
            errors: mapped,
        });
    }
    next();
};

// Register Validation
const validateRegister = [
    body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters'),
    body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required'),
    body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
    // Role is assigned server-side (student) — do not accept role from client
];

// Login Validation
const validateLogin = [
    body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required'),
    body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// Create Course Validation
const validateCreateCourse = [
    body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3 })
    .withMessage('Title must be at least 3 characters'),
    body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
    body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a valid number'),
    body('isFree')
    .isBoolean()
    .withMessage('isFree must be a boolean'),
];

// Update Course Validation
const validateUpdateCourse = [
    body('title')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Title must be at least 3 characters'),
    body('description')
    .optional()
    .trim(),
    body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a valid number'),
    body('isFree')
    .optional()
    .isBoolean()
    .withMessage('isFree must be a boolean'),
];

// Upload Video Validation
const validateUploadVideo = [
    body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required'),
    body('description')
    .optional()
    .trim(),
];

// Upload Notes Validation
const validateUploadNotes = [
    body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required'),
];

// Enroll Validation
const validateEnroll = [
    body('payment_status')
    .optional()
    .isBoolean()
    .withMessage('payment_status must be a boolean'),
];

module.exports = {
    handleValidationErrors,
    validateRegister,
    validateLogin,
    validateCreateCourse,
    validateUpdateCourse,
    validateUploadVideo,
    validateUploadNotes,
    validateEnroll,
};