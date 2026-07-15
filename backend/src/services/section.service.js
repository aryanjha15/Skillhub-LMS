const sectionRepository = require('../repositories/section.repository');
const courseRepository = require('../repositories/course.repository');
const AppError = require('../utils/AppError');

class SectionService {
    async createSection(courseId, instructorId, sectionData) {
        // 1. Verify course exists and user is the instructor
        const course = await courseRepository.findById(courseId);
        if (!course) {
            throw new AppError('Course not found', 404);
        }
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to manage this course content', 403);
        }

        // 2. Determine order
        const existingSections = await sectionRepository.findByCourse(courseId);
        const order = existingSections.length + 1;

        // 3. Create section
        return await sectionRepository.create({
            title: sectionData.title,
            courseId,
            order
        });
    }

    async updateSection(sectionId, instructorId, updateData) {
        const section = await sectionRepository.findById(sectionId);
        if (!section) {
            throw new AppError('Section not found', 404);
        }

        const course = await courseRepository.findById(section.courseId);
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to manage this course content', 403);
        }

        return await sectionRepository.update(sectionId, { title: updateData.title });
    }

    async deleteSection(sectionId, instructorId) {
        const section = await sectionRepository.findById(sectionId);
        if (!section) {
            throw new AppError('Section not found', 404);
        }

        const course = await courseRepository.findById(section.courseId);
        if (course.instructor._id.toString() !== instructorId.toString()) {
            throw new AppError('You do not have permission to manage this course content', 403);
        }

        await sectionRepository.delete(sectionId);
        return { message: 'Section deleted successfully' };
    }
}

module.exports = new SectionService();
