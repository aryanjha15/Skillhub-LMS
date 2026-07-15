const reviewService = require('../services/review.service');

class ReviewController {
    async leaveReview(req, res, next) {
        try {
            const studentId = req.user.id;
            const { courseId } = req.params;
            const review = await reviewService.leaveReview(studentId, courseId, req.body);

            res.status(201).json({
                success: true,
                data: review
            });
        } catch (error) {
            next(error);
        }
    }

    async getReviews(req, res, next) {
        try {
            const { courseId } = req.params;
            const reviews = await reviewService.getCourseReviews(courseId);

            res.status(200).json({
                success: true,
                data: reviews
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ReviewController();
