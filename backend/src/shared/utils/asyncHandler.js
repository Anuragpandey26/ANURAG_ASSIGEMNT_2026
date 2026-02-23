// Async error wrapper — eliminates repetitive try/catch in controllers (DRY)
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
