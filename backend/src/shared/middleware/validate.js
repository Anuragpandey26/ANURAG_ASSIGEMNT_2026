import { ValidationError } from '../errors/AppError.js';

// Middleware factory that validates req.body, req.params, req.query with a Zod schema
export const validate = (schema, property = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
        const errors = result.error.issues.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
        }));
        return next(new ValidationError('Validation failed', errors));
    }
    req[property] = result.data; // use coerced/transformed values
    next();
};
