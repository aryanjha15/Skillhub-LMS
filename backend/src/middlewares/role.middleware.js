const AppError = require('../utils/AppError');

/**
 * Middleware to restrict access to specific user roles (e.g. Instructor, Admin)
 * @param {...string} roles - The allowed roles
 */
const restrictTo = (...roles) => {
    return (req, res, next) => {
        // req.user is set by the auth.middleware
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action', 403));
        }
        next();
    };
};

module.exports = restrictTo;
