const enrollmentRepository = require('../repositories/enrollment.repository');
const Course = require('../models/Course');
const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const AppError = require('../utils/AppError');

class EnrollmentService {
    // Enroll the logged-in student in a course
    async enroll(req, res, next) {
        try {
            const studentId = req.user.id;
            const { courseId } = req.body;

            // 1. Ensure the course exists and is published
            const course = await Course.findById(courseId);
            if (!course || !course.isPublished) {
                throw new AppError('Course not found or not published', 404);
            }

            // 2. Instructors cannot enroll in their own courses
            if (course.instructor.toString() === studentId.toString()) {
                throw new AppError('You are the instructor of this course and cannot enroll in it', 400);
            }

            // 3. Prevent duplicate enrollment
            const existingEnrollment = await enrollmentRepository.findByStudentAndCourse(studentId, courseId);
            if (existingEnrollment) {
                throw new AppError('You are already enrolled in this course', 400);
            }

            // 4. Handle paid course mock check (extensible for Payment Gateway integration)
            if (course.price > 0) {
                console.log(`Paid course: $${course.price}. Verification / payment gateway process placeholder.`);
                // Payment integration would go here. For now, we auto-approve or mock success.
            }

            // 5. Create enrollment
            const enrollment = await enrollmentRepository.create(studentId, courseId);

            res.status(201).json({
                success: true,
                data: enrollment
            });
        } catch (error) {
            next(error);
        }
    }

    // Return list of courses the logged-in student is enrolled in
    async getMyEnrollments(req, res, next) {
        try {
            const studentId = req.user.id;
            const enrollments = await enrollmentRepository.getStudentEnrollments(studentId);
            res.status(200).json({
                success: true,
                data: enrollments
            });
        } catch (error) {
            next(error);
        }
    }

    // Update progress for a lesson (adds lessonId to completedLessons)
    async updateProgress(req, res, next) {
        try {
            const studentId = req.user.id;
            const { courseId, lessonId } = req.body;
            if (!courseId || !lessonId) {
                throw new AppError('courseId and lessonId are required', 400);
            }

            // 1. Verify enrollment exists
            const enrollment = await enrollmentRepository.findByStudentAndCourse(studentId, courseId);
            if (!enrollment) {
                throw new AppError('Enrollment not found', 404);
            }

            // 2. Fetch all sections for the course
            const sections = await Section.find({ courseId });
            const sectionIds = sections.map(s => s._id);

            // 3. Fetch all lessons for these sections to get total lesson count
            const totalLessons = await Lesson.countDocuments({ sectionId: { $in: sectionIds } });

            // 4. Update the completedLessons array atomically
            const updatedEnrollment = await enrollmentRepository.updateProgress(studentId, courseId, lessonId);

            // 5. Calculate new percentage
            const completedCount = updatedEnrollment.completedLessons.length;
            const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

            // 6. Update percentage and check if 100% complete
            updatedEnrollment.progress = progressPercentage;
            updatedEnrollment.isCompleted = progressPercentage === 100;
            await updatedEnrollment.save();

            res.status(200).json({
                success: true,
                data: updatedEnrollment
            });
        } catch (error) {
            next(error);
        }
    }

    // Check if the student is enrolled in a specific course and return progress
    async checkEnrollment(req, res, next) {
        try {
            const studentId = req.user.id;
            const { courseId } = req.params;
            const enrollment = await enrollmentRepository.findByStudentAndCourse(studentId, courseId);
            res.status(200).json({
                success: true,
                data: enrollment ? { 
                    enrolled: true, 
                    progress: enrollment.progress, 
                    completedLessons: enrollment.completedLessons 
                } : { enrolled: false }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new EnrollmentService();
