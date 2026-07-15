const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            trim: true
        }
    },
    { timestamps: true }
);

// Prevent a student from leaving multiple reviews for the same course
reviewSchema.index({ student: 1, course: 1 }, { unique: true });

// Static method to calculate average rating of a course
reviewSchema.statics.calculateAverageRating = async function (courseId) {
    const stats = await this.aggregate([
        {
            $match: { course: courseId }
        },
        {
            $group: {
                _id: '$course',
                nRating: { $sum: 1 },
                avgRating: { $avg: '$rating' }
            }
        }
    ]);

    if (stats.length > 0) {
        await mongoose.model('Course').findByIdAndUpdate(courseId, {
            averageRating: Math.round(stats[0].avgRating * 10) / 10
        });
    } else {
        await mongoose.model('Course').findByIdAndUpdate(courseId, {
            averageRating: 0
        });
    }
};

// Post-save hook to calculate average rating
reviewSchema.post('save', function () {
    this.constructor.calculateAverageRating(this.course);
});

// Post-delete hook to recalculate average rating
reviewSchema.post('remove', function () {
    this.constructor.calculateAverageRating(this.course);
});

module.exports = mongoose.model('Review', reviewSchema);
