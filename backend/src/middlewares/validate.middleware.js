const AppError = require('../utils/AppError');

/**
 * Middleware to validate incoming request data against a Zod schema (DTO).
 * @param {Object} schema - Zod schema object containing body, query, or params validation
 */
const validate = (schema) => (req, res, next) => {
    try {
        const parsed = schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        // Assign validated and transformed data back to req properties only if defined in the schema
        if (parsed.body !== undefined) req.body = parsed.body;
        if (parsed.query !== undefined) req.query = parsed.query;
        if (parsed.params !== undefined) req.params = parsed.params;
        next();
    } catch (err) {
        // Zod throws a ZodError which contains an array of issues.
        const issues = err.issues || err.errors || [];
        const errorMessages = Array.isArray(issues) && issues.length > 0
            ? issues.map((e) => e.message).join(', ')
            : err.message;
        return next(new AppError(`Validation failed: ${errorMessages}`, 400));
    }
};

module.exports = validate;
