const enrollmentService = require('../services/enrollment.service');
const { enrollDto } = require('../dto/enrollment.dto');
const protect = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = require('express').Router();

// Enroll in a course (protected)
router.post('/', protect, validate(enrollDto), enrollmentService.enroll);

// Get current user's enrollments
router.get('/me', protect, enrollmentService.getMyEnrollments);

// Check if user is enrolled in a specific course
router.get('/course/:courseId', protect, enrollmentService.checkEnrollment);

// Update progress (e.g., complete a lesson)
router.post('/progress', protect, enrollmentService.updateProgress);

module.exports = router;
