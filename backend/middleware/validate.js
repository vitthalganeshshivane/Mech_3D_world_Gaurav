const { validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
    return sendError(res, errors[0]?.message || 'Validation failed.', 400, errors);
  }
  next();
}

module.exports = {
  validateRequest,
};
