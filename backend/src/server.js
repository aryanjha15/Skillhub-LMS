const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
// Custom function to sanitize query inputs to prevent NoSQL Injection (Express 5 safe)
const sanitizeObject = (obj) => {
    if (obj instanceof Object) {
        for (const key in obj) {
            if (key.startsWith('$')) {
                delete obj[key];
            } else {
                sanitizeObject(obj[key]);
            }
        }
    }
};
const customMongoSanitize = (req, res, next) => {
    if (req.body) sanitizeObject(req.body);
    if (req.query) sanitizeObject(req.query);
    if (req.params) sanitizeObject(req.params);
    next();
};
const cookieParser = require('cookie-parser');
require('dotenv').config();

// Config imports
const connectDB = require('./config/db');
// const logger = require('./utils/logger');

// Connect to Database
connectDB();

const app = express();

// ==========================================
// 1. GLOBAL MIDDLEWARES
// ==========================================

// Set security HTTP headers (configured to allow cross-origin requests from frontend)
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Development logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(customMongoSanitize);

// Implement CORS
app.use(cors({
    origin: 'http://localhost:5173', // Vite default port
    credentials: true // Allow cookies to be sent
}));

// Rate limiting (adjusted for high threshold in development environment)
const limiter = rateLimit({
    max: process.env.NODE_ENV === 'development' ? 10000 : 100, // 10k requests/hr in dev
    windowMs: 60 * 60 * 1000, // 1 hour
    message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

// ==========================================
// 2. ROUTES
// ==========================================
const authRoutes = require('./routes/auth.routes');
const courseRoutes = require('./routes/course.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const sectionRoutes = require('./routes/section.routes');
const lessonRoutes = require('./routes/lesson.routes');
const categoryRoutes = require('./routes/category.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);
app.use('/api/v1/sections', sectionRoutes);
app.use('/api/v1/lessons', lessonRoutes);
app.use('/api/v1/categories', categoryRoutes);

app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'SkillHub API is running gracefully 🚀'
    });
});

// ==========================================
// 3. GLOBAL ERROR HANDLER (To be added)
// ==========================================
app.use((err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';
    
    console.error('Error occurred 💥:', err);

    res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: err.message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ==========================================
// 4. SERVER START
// ==========================================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});
