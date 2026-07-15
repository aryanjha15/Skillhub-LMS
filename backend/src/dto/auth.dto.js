const { z } = require('zod');

// DTO for Registration
const registerDto = z.object({
    body: z.object({
        name: z.string({ required_error: 'Name is required' })
               .min(2, 'Name must be at least 2 characters')
               .max(50, 'Name cannot exceed 50 characters'),
        email: z.string({ required_error: 'Email is required' })
                .email('Invalid email address format'),
        password: z.string({ required_error: 'Password is required' })
                   .min(8, 'Password must be at least 8 characters'),
        role: z.enum(['Student', 'Instructor']).optional() // Admin should be created manually or via a secure route
    })
});

// DTO for Login
const loginDto = z.object({
    body: z.object({
        email: z.string({ required_error: 'Email is required' })
                .email('Invalid email address format'),
        password: z.string({ required_error: 'Password is required' })
    })
});

module.exports = {
    registerDto,
    loginDto
};
