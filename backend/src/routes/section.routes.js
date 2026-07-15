const express = require('express');
const sectionController = require('../controllers/section.controller');
const protect = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { createSectionDto } = require('../dto/section.dto');
const lessonRouter = require('./lesson.routes');

const router = express.Router({ mergeParams: true });

// Nest lessons under sections: /api/v1/sections/:sectionId/lessons
router.use('/:sectionId/lessons', lessonRouter);

// Route to create section under a course: POST /api/v1/courses/:courseId/sections
router.post('/', protect, restrictTo('Instructor', 'Admin'), validate(createSectionDto), sectionController.createSection);

// Routes to update/delete section: PUT / DELETE /api/v1/sections/:id (mergeParams handles direct calls as well)
router.put('/:id', protect, restrictTo('Instructor', 'Admin'), validate(createSectionDto), sectionController.updateSection);
router.delete('/:id', protect, restrictTo('Instructor', 'Admin'), sectionController.deleteSection);

module.exports = router;
