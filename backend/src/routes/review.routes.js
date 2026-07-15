const express = require('express');
const reviewController = require('../controllers/review.controller');
const protect = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { leaveReviewDto } = require('../dto/review.dto');

const router = express.Router({ mergeParams: true });

// GET /api/v1/courses/:courseId/reviews
router.get('/', reviewController.getReviews);

// POST /api/v1/courses/:courseId/reviews (Protected)
router.post('/', protect, validate(leaveReviewDto), reviewController.leaveReview);

module.exports = router;
