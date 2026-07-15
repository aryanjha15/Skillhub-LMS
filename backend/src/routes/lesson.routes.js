const express = require('express');
const lessonController = require('../controllers/lesson.controller');
const protect = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { createLessonDto } = require('../dto/lesson.dto');

const router = express.Router({ mergeParams: true });

// Route to create lesson under a section: POST /api/v1/sections/:sectionId/lessons
router.post('/', protect, restrictTo('Instructor', 'Admin'), validate(createLessonDto), lessonController.createLesson);

// Routes to update/delete lesson: PUT / DELETE /api/v1/lessons/:id
router.put('/:id', protect, restrictTo('Instructor', 'Admin'), validate(createLessonDto), lessonController.updateLesson);
router.delete('/:id', protect, restrictTo('Instructor', 'Admin'), lessonController.deleteLesson);

module.exports = router;
