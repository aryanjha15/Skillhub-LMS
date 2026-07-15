const Lesson = require('../models/Lesson');

class LessonRepository {
    async create(lessonData) {
        return await Lesson.create(lessonData);
    }

    async findById(id) {
        return await Lesson.findById(id);
    }

    async findBySection(sectionId) {
        return await Lesson.find({ sectionId }).sort('order');
    }

    async update(id, updateData) {
        return await Lesson.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    }

    async delete(id) {
        return await Lesson.findByIdAndDelete(id);
    }
}

module.exports = new LessonRepository();
