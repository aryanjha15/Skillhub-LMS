const lessonRepository = require('../repositories/lesson.repository');
const sectionRepository = require('../repositories/section.repository');
const courseRepository = require('../repositories/course.repository');
const AppError = require('../utils/AppError');

class LessonService {
    async createLesson(sectionId, instructorId, lessonData) {
        // 1. Verify section exists
        const section = await sectionRepository.findById(sectionId);
        if (!section) {
            throw new AppError('Section not found', 404);
        }

        // 2. Verify course instructor
        const course = await courseRepository.findById(section.courseId);
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to manage this course content', 403);
        }

        // 3. Determine order
        const existingLessons = await lessonRepository.findBySection(sectionId);
        const order = existingLessons.length + 1;

        // 4. Create lesson
        return await lessonRepository.create({
            title: lessonData.title,
            sectionId,
            videoUrl: lessonData.videoUrl || 'https://www.w3schools.com/html/mov_bbb.mp4', // Default placeholder video stream
            duration: lessonData.duration || 10, // Default duration in seconds
            order,
            resources: lessonData.resources || []
        });
    }

    async updateLesson(lessonId, instructorId, updateData) {
        const lesson = await lessonRepository.findById(lessonId);
        if (!lesson) {
            throw new AppError('Lesson not found', 404);
        }

        const section = await sectionRepository.findById(lesson.sectionId);
        const course = await courseRepository.findById(section.courseId);
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to manage this course content', 403);
        }

        return await lessonRepository.update(lessonId, updateData);
    }

    async deleteLesson(lessonId, instructorId) {
        const lesson = await lessonRepository.findById(lessonId);
        if (!lesson) {
            throw new AppError('Lesson not found', 404);
        }

        const section = await sectionRepository.findById(lesson.sectionId);
        const course = await courseRepository.findById(section.courseId);
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to manage this course content', 403);
        }

        await lessonRepository.delete(lessonId);
        return { message: 'Lesson deleted successfully' };
    }
}

module.exports = new LessonService();
