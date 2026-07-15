const sectionService = require('../services/section.service');

class SectionController {
    async createSection(req, res, next) {
        try {
            const instructorId = req.user.id;
            const { courseId } = req.params;
            const section = await sectionService.createSection(courseId, instructorId, req.body);

            res.status(201).json({
                success: true,
                data: section
            });
        } catch (error) {
            next(error);
        }
    }

    async updateSection(req, res, next) {
        try {
            const instructorId = req.user.id;
            const { id } = req.params;
            const section = await sectionService.updateSection(id, instructorId, req.body);

            res.status(200).json({
                success: true,
                data: section
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteSection(req, res, next) {
        try {
            const instructorId = req.user.id;
            const { id } = req.params;
            const result = await sectionService.deleteSection(id, instructorId);

            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new SectionController();
