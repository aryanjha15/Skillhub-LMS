const { verifyAccessToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const userRepository = require('../repositories/user.repository');

// Middleware to protect routes – expects JWT in Authorization header (Bearer <token>)
module.exports = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader) {
            throw new AppError('No Authorization header provided', 401);
        }
        const token = authHeader.split(' ')[1]; // Expected format: "Bearer <token>"
        if (!token) {
            throw new AppError('Token missing from Authorization header', 401);
        }
        const decoded = verifyAccessToken(token);
        // Fetch user from DB to verify existence and check role
        const user = await userRepository.findById(decoded.id);
        if (!user) {
            throw new AppError('The user belonging to this token no longer exists.', 401);
        }
        
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return next(new AppError('Invalid or expired token', 401));
        }
        next(error);
    }
};
