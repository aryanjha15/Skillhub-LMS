const { z } = require('zod');

const leaveReviewDto = z.object({
    body: z.object({
        rating: z.union([z.number(), z.string().transform(val => Number(val))])
                 .refine(val => val >= 1 && val <= 5, 'Rating must be between 1 and 5'),
        comment: z.string().optional()
    })
});

module.exports = {
    leaveReviewDto
};
