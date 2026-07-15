const courseService = require('../services/course.service');

class CourseController {
    async createCourse(req, res, next) {
        try {
            // Instructor ID will eventually come from the auth middleware (e.g. req.user._id)
            // For now, we assume it's passed or mocked.
            // When we implement auth middleware, it will be: const instructorId = req.user._id;
            const instructorId = req.user ? req.user._id : '64b1f1c2e4b0a1a2b3c4d5e6'; // Temporary mock

            const course = await courseService.createCourse(req.body, instructorId, req.file);

            res.status(201).json({
                success: true,
                data: course
            });
        } catch (error) {
            next(error);
        }
    }

    async getInstructorCourses(req, res, next) {
        try {
            const instructorId = req.user.id;
            const courses = await courseService.getInstructorCourses(instructorId);
            res.status(200).json({
                success: true,
                data: courses
            });
        } catch (error) {
            next(error);
        }
    }

    async getCourse(req, res, next) {
        try {
            const course = await courseService.getCourseById(req.params.id);
            res.status(200).json({
                success: true,
                data: course
            });
        } catch (error) {
            next(error);
        }
    }

    async getCatalog(req, res, next) {
        try {
            const { courses, total } = await courseService.getCatalog(req.query);
            
            res.status(200).json({
                success: true,
                data: courses,
                meta: {
                    total,
                    page: parseInt(req.query.page || 1, 10),
                    limit: parseInt(req.query.limit || 10, 10)
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new CourseController();
