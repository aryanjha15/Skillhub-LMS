const { z } = require('zod');

const createLessonDto = z.object({
    body: z.object({
        title: z.string({ required_error: 'Lesson title is required' })
                .min(2, 'Lesson title must be at least 2 characters'),
        videoUrl: z.string().url('Invalid video URL').optional(),
        duration: z.union([z.number(), z.string().transform(val => Number(val))]).optional(),
        resources: z.array(z.object({
            name: z.string(),
            url: z.string().url()
        })).optional()
    })
});

module.exports = {
    createLessonDto
};
