const Review = require('../models/Review');

class ReviewRepository {
    async create(reviewData) {
        return await Review.create(reviewData);
    }

    async findByStudentAndCourse(studentId, courseId) {
        return await Review.findOne({ student: studentId, course: courseId });
    }

    async findByCourse(courseId) {
        return await Review.find({ course: courseId })
            .populate('student', 'name avatar')
            .sort('-createdAt');
    }
}

module.exports = new ReviewRepository();
