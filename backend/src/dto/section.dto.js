const { z } = require('zod');

const createSectionDto = z.object({
    body: z.object({
        title: z.string({ required_error: 'Section title is required' })
                .min(2, 'Section title must be at least 2 characters')
    })
});

module.exports = {
    createSectionDto
};
