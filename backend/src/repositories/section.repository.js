const Section = require('../models/Section');

class SectionRepository {
    async create(sectionData) {
        return await Section.create(sectionData);
    }

    async findById(id) {
        return await Section.findById(id);
    }

    async findByCourse(courseId) {
        return await Section.find({ courseId }).sort('order');
    }

    async update(id, updateData) {
        return await Section.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    }

    async delete(id) {
        return await Section.findByIdAndDelete(id);
    }
}

module.exports = new SectionRepository();
