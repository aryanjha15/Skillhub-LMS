const { z } = require('zod');

const enrollDto = z.object({
    body: z.object({
        courseId: z.string({ required_error: 'Course ID is required' })
    })
});

module.exports = {
    enrollDto
};
