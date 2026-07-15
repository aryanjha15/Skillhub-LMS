const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Course title is required'],
            trim: true
        },
        description: {
            type: String,
            required: [true, 'Course description is required']
        },
        thumbnail: {
            type: String,
            required: [true, 'Course thumbnail is required'] // Points to Cloudinary URL
        },
        price: {
            type: Number,
            default: 0 // 0 means free course
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Course category is required']
        },
        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Instructor is required']
        },
        isPublished: {
            type: Boolean,
            default: false // Draft by default
        },
        averageRating: {
            type: Number,
            default: 0
        },
        totalStudents: {
            type: Number,
            default: 0
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced'],
            default: 'Beginner'
        },
        language: {
            type: String,
            default: 'English'
        },
        requirements: {
            type: [String],
            default: []
        },
        whatYouWillLearn: {
            type: [String],
            default: []
        }
    },
    { 
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Search Architecture: Create indexes for fast searching & filtering
courseSchema.index({ title: 'text', description: 'text' });
courseSchema.index({ category: 1 });
courseSchema.index({ instructor: 1 });
courseSchema.index({ price: 1 });
courseSchema.index({ averageRating: -1 });
courseSchema.index({ createdAt: -1 });

// Virtual populate for sections
courseSchema.virtual('sections', {
    ref: 'Section',
    localField: '_id',
    foreignField: 'courseId',
    options: { sort: { order: 1 } }
});

module.exports = mongoose.model('Course', courseSchema);
