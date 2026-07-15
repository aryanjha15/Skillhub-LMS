const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Category name is required'],
            unique: true,
            trim: true
        },
        slug: {
            type: String,
            unique: true,
            lowercase: true
        },
        icon: {
            type: String, // e.g., URL or lucide-react icon name
            default: 'Code'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
