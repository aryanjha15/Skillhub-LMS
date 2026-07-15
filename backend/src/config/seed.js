const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./db');
const User = require('../models/User');
const Category = require('../models/Category');
const Course = require('../models/Course');
const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Review = require('../models/Review');
require('dotenv').config();

const seedDatabase = async () => {
    try {
        console.log('Seeding database...');
        
        // 1. Connect to DB
        await connectDB();

        // 2. Clear existing collections
        await User.deleteMany({});
        await Category.deleteMany({});
        await Course.deleteMany({});
        await Section.deleteMany({});
        await Lesson.deleteMany({});
        await Enrollment.deleteMany({});
        await Review.deleteMany({});

        console.log('Cleared database.');

        // 3. Seed Users (Student, Instructor, Admin)
        const passwordHash = await bcrypt.hash('password123', 12);
        
        const student = await User.create({
            name: 'John Student',
            email: 'student@skillhub.com',
            password: passwordHash,
            role: 'Student',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
        });

        const instructor = await User.create({
            name: 'Dr. Jane Instructor',
            email: 'instructor@skillhub.com',
            password: passwordHash,
            role: 'Instructor',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
        });

        const admin = await User.create({
            name: 'Alice Admin',
            email: 'admin@skillhub.com',
            password: passwordHash,
            role: 'Admin',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80'
        });

        console.log('Seeded Users:');
        console.log('  - Student: student@skillhub.com / password123');
        console.log('  - Instructor: instructor@skillhub.com / password123');
        console.log('  - Admin: admin@skillhub.com / password123');

        // 4. Seed Categories
        const devCat = await Category.create({ name: 'Development', slug: 'development', icon: 'Code' });
        const designCat = await Category.create({ name: 'Design', slug: 'design', icon: 'Palette' });
        const dsCat = await Category.create({ name: 'Data Science', slug: 'data-science', icon: 'Database' });
        const mktgCat = await Category.create({ name: 'Marketing', slug: 'marketing', icon: 'Briefcase' });

        console.log('Seeded Categories.');

        // 5. Seed Courses
        const course1 = await Course.create({
            title: 'Complete Web Development Bootcamp',
            description: 'Learn HTML, CSS, JavaScript, Node.js, Express, and MongoDB. Build real-world projects and become a full-stack engineer.',
            thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1280&q=80',
            price: 49.99,
            category: devCat._id,
            instructor: instructor._id,
            isPublished: true,
            level: 'Beginner',
            language: 'English',
            requirements: ['A computer with internet access', 'No programming experience required'],
            whatYouWillLearn: [
                'HTML5 & CSS3 layouts',
                'JavaScript ES6+ fundamentals',
                'Backend web development with Express & Node',
                'NoSQL databases using MongoDB'
            ]
        });

        const course2 = await Course.create({
            title: 'Advanced UI/UX Design Masterclass',
            description: 'Master Figma, color theory, wireframing, prototyping, and modern design systems. Learn the secrets of premium user experiences.',
            thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1280&q=80',
            price: 59.99,
            category: designCat._id,
            instructor: instructor._id,
            isPublished: true,
            level: 'Intermediate',
            language: 'English',
            requirements: ['Basic understanding of web interfaces', 'Figma desktop app installed'],
            whatYouWillLearn: [
                'Figma masterclass prototyping',
                'Color science and typography principles',
                'Creating scalable design systems',
                'Conducting user research and testing'
            ]
        });

        const course3 = await Course.create({
            title: 'Data Science with Python',
            description: 'Learn Pandas, NumPy, Matplotlib, Scikit-Learn, and build robust machine learning models from scratch.',
            thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1280&q=80',
            price: 0, // Free course
            category: dsCat._id,
            instructor: instructor._id,
            isPublished: true,
            level: 'Beginner',
            language: 'English',
            requirements: ['Basic mathematics knowledge', 'No programming experience needed'],
            whatYouWillLearn: [
                'Data manipulation with Pandas & NumPy',
                'Data visualization with Matplotlib & Seaborn',
                'Machine learning algorithms',
                'Deploying model APIs'
            ]
        });

        console.log('Seeded Courses.');

        // 6. Seed Sections and Lessons for Course 1
        const sec1 = await Section.create({
            title: 'Introduction & Getting Started',
            courseId: course1._id,
            order: 1
        });

        const sec2 = await Section.create({
            title: 'JavaScript ES6 Core Concepts',
            courseId: course1._id,
            order: 2
        });

        const lesson1_1 = await Lesson.create({
            title: 'Course Welcome & Workspace Setup',
            sectionId: sec1._id,
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            duration: 12,
            order: 1,
            resources: [{ name: 'Setup Guide PDF', url: 'https://example.com/setup-guide.pdf' }]
        });

        const lesson1_2 = await Lesson.create({
            title: 'Understanding Web Architecture',
            sectionId: sec1._id,
            videoUrl: 'https://www.w3schools.com/html/movie.mp4',
            duration: 10,
            order: 2
        });

        const lesson2_1 = await Lesson.create({
            title: 'Variables, Constants, and Scope',
            sectionId: sec2._id,
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            duration: 25,
            order: 1
        });

        const lesson2_2 = await Lesson.create({
            title: 'Arrow Functions and Array Methods',
            sectionId: sec2._id,
            videoUrl: 'https://www.w3schools.com/html/movie.mp4',
            duration: 15,
            order: 2
        });

        console.log('Seeded Sections and Lessons.');

        // 7. Seed sample enrollment and review
        // Student is already enrolled in Course 3 (Free course)
        await Enrollment.create({
            student: student._id,
            course: course3._id,
            progress: 0
        });

        // Add totalStudents increments
        course3.totalStudents = 1;
        await course3.save();

        console.log('Seeded Sample Enrollment.');

        console.log('Database Seeding Complete! 🎉');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedDatabase();
