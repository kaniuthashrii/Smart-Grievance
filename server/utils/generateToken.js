const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token for the given user ID
 * @param {string} id - User's MongoDB _id
 * @returns {string} JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

module.exports = generateToken;
