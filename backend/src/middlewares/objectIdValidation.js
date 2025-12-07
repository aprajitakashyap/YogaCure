const { isValidObjectId } = require('../utils/validation');

/**
 * Middleware to validate MongoDB ObjectId in route parameters
 * @param {string} paramName - Name of the parameter to validate (default: 'id')
 */
exports.validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id) {
      return res.status(400).json({ error: `${paramName} parameter is required` });
    }
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: `Invalid ${paramName}: must be a valid ObjectId` });
    }
    
    next();
  };
};

