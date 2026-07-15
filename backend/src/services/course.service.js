const courseRepository = require('../repositories/course.repository');
const AppError = require('../utils/AppError');

class CourseService {
    async createCourse(courseData, instructorId, file) {
        if (!file) {
            throw new AppError('Course thumbnail is required', 400);
        }

        const newCourse = await courseRepository.create({
            ...courseData,
            instructor: instructorId,
            thumbnail: file.path // Cloudinary URL automatically returned by Multer-Cloudinary
        });

        return newCourse;
    }

    async getCourseById(id) {
        const course = await courseRepository.findById(id);
        if (!course) {
            throw new AppError('Course not found', 404);
        }
        return course;
    }

    async updateCourse(id, updateData, instructorId, file) {
        const course = await courseRepository.findById(id);
        
        if (!course) {
            throw new AppError('Course not found', 404);
        }

        // Verify that the person updating is the actual instructor
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to update this course', 403);
        }

        if (file) {
            updateData.thumbnail = file.path;
        }

        const updatedCourse = await courseRepository.update(id, updateData);
        return updatedCourse;
    }

    async getInstructorCourses(instructorId) {
        const result = await courseRepository.searchAndPaginate(
            { instructor: instructorId, isPublished: { $in: [true, false] } },
            null,
            1,
            100,
            '-createdAt'
        );
        return result.courses;
    }

    async getCatalog(queryStr) {
        const { search, page = 1, limit = 12, sort = '-createdAt', ...filters } = queryStr;
        
        const parsedPage = parseInt(page, 10);
        const parsedLimit = parseInt(limit, 10);

        return await courseRepository.searchAndPaginate(filters, search, parsedPage, parsedLimit, sort);
    }
}

module.exports = new CourseService();
