const { z } = require('zod');

const createCourseDto = z.object({
    body: z.object({
        title: z.string({ required_error: 'Course title is required' })
                .min(5, 'Title must be at least 5 characters'),
        description: z.string({ required_error: 'Course description is required' })
                      .min(10, 'Description must be at least 10 characters'),
        price: z.string().optional().transform(val => Number(val) || 0), // Multer form-data sends strings
        category: z.string({ required_error: 'Category ID is required' }),
        // instructor will be extracted from req.user
    })
});

const updateCourseDto = z.object({
    body: z.object({
        title: z.string().min(5).optional(),
        description: z.string().min(10).optional(),
        price: z.string().transform(val => Number(val)).optional(),
        category: z.string().optional(),
        isPublished: z.union([z.boolean(), z.string().transform(val => val === 'true')]).optional()
    })
});

module.exports = {
    createCourseDto,
    updateCourseDto
};
