const express = require('express');
const courseController = require('../controllers/course.controller');
const validate = require('../middlewares/validate.middleware');
const { createCourseDto } = require('../dto/course.dto');
const { uploadImage } = require('../middlewares/upload.middleware');
const reviewRouter = require('./review.routes');
const sectionRouter = require('./section.routes');
const protect = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');

const router = express.Router();

// Nest reviews under courses: /api/v1/courses/:courseId/reviews
router.use('/:courseId/reviews', reviewRouter);

// Nest sections under courses: /api/v1/courses/:courseId/sections
router.use('/:courseId/sections', sectionRouter);

// GET instructor's own courses (Protected, Instructor/Admin only)
router.get('/instructor/me', protect, restrictTo('Instructor', 'Admin'), courseController.getInstructorCourses);

// GET all courses (Catalog Search/Filter/Paginate)
router.get('/', courseController.getCatalog);

// GET single course
router.get('/:id', courseController.getCourse);

// POST create course (Requires Auth in future, Multer image upload, Zod Validation)
router.post(
    '/',
    uploadImage.single('thumbnail'), // Multer parses the multipart/form-data
    validate(createCourseDto),       // Zod validates the text fields
    courseController.createCourse
);

module.exports = router;
