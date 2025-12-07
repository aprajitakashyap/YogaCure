const mongoose = require('mongoose');

/**
 * Validates if a string is a valid MongoDB ObjectId
 * @param {string} id - The ID to validate
 * @returns {boolean} - True if valid ObjectId
 */
exports.isValidObjectId = (id) => {
  if (!id || typeof id !== 'string') {
    return false;
  }
  return mongoose.Types.ObjectId.isValid(id);
};

/**
 * Validates and converts string to ObjectId
 * @param {string} id - The ID to validate and convert
 * @returns {mongoose.Types.ObjectId|null} - ObjectId if valid, null otherwise
 */
exports.toObjectId = (id) => {
  if (!exports.isValidObjectId(id)) {
    return null;
  }
  return new mongoose.Types.ObjectId(id);
};

/**
 * Validates a number is within a range
 * @param {number} value - The value to validate
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {boolean} - True if within range
 */
exports.isInRange = (value, min, max) => {
  const num = Number(value);
  if (isNaN(num)) return false;
  return num >= min && num <= max;
};

/**
 * Validates a number is positive
 * @param {number} value - The value to validate
 * @returns {boolean} - True if positive
 */
exports.isPositive = (value) => {
  const num = Number(value);
  if (isNaN(num)) return false;
  return num > 0;
};

/**
 * Validates a date string is valid
 * @param {string} dateString - The date string to validate
 * @returns {boolean} - True if valid date
 */
exports.isValidDate = (dateString) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

/**
 * Sanitizes a string by trimming and removing HTML tags
 * @param {string} str - The string to sanitize
 * @returns {string} - Sanitized string
 */
exports.sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/<[^>]*>/g, '');
};

/**
 * Validates an array of ObjectIds
 * @param {Array} ids - Array of IDs to validate
 * @returns {boolean} - True if all are valid ObjectIds
 */
exports.isValidObjectIdArray = (ids) => {
  if (!Array.isArray(ids)) return false;
  return ids.every(id => exports.isValidObjectId(id));
};

