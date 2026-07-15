const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

class EnrollmentRepository {
    async create(studentId, courseId) {
        // Also update the course totalStudents count
        await Course.findByIdAndUpdate(courseId, { $inc: { totalStudents: 1 } });
        return await Enrollment.create({ student: studentId, course: courseId });
    }

    async findByStudentAndCourse(studentId, courseId) {
        return await Enrollment.findOne({ student: studentId, course: courseId });
    }

    async getStudentEnrollments(studentId) {
        return await Enrollment.find({ student: studentId })
            .populate({
                path: 'course',
                select: 'title thumbnail instructor',
                populate: { path: 'instructor', select: 'name' }
            })
            .sort('-createdAt');
    }

    async updateProgress(studentId, courseId, lessonId) {
        // Find enrollment and add lessonId to completedLessons if not already present
        return await Enrollment.findOneAndUpdate(
            { student: studentId, course: courseId },
            { $addToSet: { completedLessons: lessonId } },
            { new: true }
        );
    }
}

module.exports = new EnrollmentRepository();
