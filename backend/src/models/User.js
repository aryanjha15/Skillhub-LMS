const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please tell us your name!'],
            trim: true
        },
        email: {
            type: String,
            required: [true, 'Please provide your email'],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: 8,
            select: false // Never return password in queries by default
        },
        role: {
            type: String,
            enum: ['Student', 'Instructor', 'Admin'],
            default: 'Student'
        },
        avatar: {
            type: String,
            default: 'default.jpg'
        },
        refreshToken: {
            type: String,
            select: false
        }
    },
    {
        timestamps: true
    }
);

// We will NOT hash passwords in a pre-save hook here to keep models thin.
// Instead, our AuthService will handle password hashing before calling the Repository.
// This enforces the layered architecture.

const User = mongoose.model('User', userSchema);
module.exports = User;
