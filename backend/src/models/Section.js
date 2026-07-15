const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Section title is required'],
            trim: true
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true
        },
        order: {
            type: Number,
            required: true // Determines the sequence of sections
        }
    },
    { 
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Index to quickly fetch sections for a given course
sectionSchema.index({ courseId: 1, order: 1 });

// Virtual populate for lessons inside this section
sectionSchema.virtual('lessons', {
    ref: 'Lesson',
    localField: '_id',
    foreignField: 'sectionId',
    options: { sort: { order: 1 } }
});

module.exports = mongoose.model('Section', sectionSchema);
