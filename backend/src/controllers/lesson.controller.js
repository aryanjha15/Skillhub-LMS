const lessonService = require('../services/lesson.service');

class LessonController {
    async createLesson(req, res, next) {
        try {
            const instructorId = req.user.id;
            const { sectionId } = req.params;
            const lesson = await lessonService.createLesson(sectionId, instructorId, req.body);

            res.status(201).json({
                success: true,
                data: lesson
            });
        } catch (error) {
            next(error);
        }
    }

    async updateLesson(req, res, next) {
        try {
            const instructorId = req.user.id;
            const { id } = req.params;
            const lesson = await lessonService.updateLesson(id, instructorId, req.body);

            res.status(200).json({
                success: true,
                data: lesson
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteLesson(req, res, next) {
        try {
            const instructorId = req.user.id;
            const { id } = req.params;
            const result = await lessonService.deleteLesson(id, instructorId);

            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new LessonController();
