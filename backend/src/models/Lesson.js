const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Lesson title is required'],
            trim: true
        },
        sectionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Section',
            required: true
        },
        videoUrl: {
            type: String, // Cloudinary URL
            required: [true, 'Lesson video is required']
        },
        duration: {
            type: Number, // Duration in seconds
            default: 0
        },
        order: {
            type: Number,
            required: true // Sequence inside the section
        },
        resources: [
            {
                name: String,
                url: String // Links to PDFs, source code, etc.
            }
        ]
    },
    { timestamps: true }
);

// Index to quickly fetch lessons for a given section
lessonSchema.index({ sectionId: 1, order: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
