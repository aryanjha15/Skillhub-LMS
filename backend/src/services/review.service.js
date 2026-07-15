const reviewRepository = require('../repositories/review.repository');
const enrollmentRepository = require('../repositories/enrollment.repository');
const AppError = require('../utils/AppError');

class ReviewService {
    async leaveReview(studentId, courseId, reviewData) {
        // 1. Verify student is enrolled in the course
        const isEnrolled = await enrollmentRepository.findByStudentAndCourse(studentId, courseId);
        if (!isEnrolled) {
            throw new AppError('You must be enrolled in this course to leave a review', 403);
        }

        // 2. Verify student hasn't already reviewed this course
        const existingReview = await reviewRepository.findByStudentAndCourse(studentId, courseId);
        if (existingReview) {
            throw new AppError('You have already reviewed this course', 400);
        }

        // 3. Create review
        const review = await reviewRepository.create({
            student: studentId,
            course: courseId,
            rating: reviewData.rating,
            comment: reviewData.comment
        });

        return review;
    }

    async getCourseReviews(courseId) {
        return await reviewRepository.findByCourse(courseId);
    }
}

module.exports = new ReviewService();
