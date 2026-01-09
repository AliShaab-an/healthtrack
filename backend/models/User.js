const { query } = require("../config/database");

/**
 * User Model - Handles all user-related database operations
 */
const User = {
  /**
   * Create a new user account
   * @param {Object} userData - User information {email, passwordHash, firstName, lastName, age, gender, phone}
   * @returns {Promise<Object>} Created user with id
   */
  create: async (userData) => {
    const { email, passwordHash, firstName, lastName, age, gender, phone } =
      userData;
    const sql = `
      INSERT INTO users (email, password_hash, first_name, last_name, age, gender, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await query(sql, [
      email || null,
      passwordHash || null,
      firstName || null,
      lastName || null,
      age || null,
      gender || null,
      phone || null,
    ]);
    return { id: result.insertId, email, firstName, lastName };
  },

  /**
   * Find user by email address
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User object or null if not found
   */
  findByEmail: async (email) => {
    const sql = "SELECT * FROM users WHERE email = ?";
    const results = await query(sql, [email]);
    return results.length > 0 ? results[0] : null;
  },

  /**
   * Find user by ID
   * @param {number} userId - User ID
   * @returns {Promise<Object|null>} User object or null if not found
   */
  findById: async (userId) => {
    const sql =
      "SELECT id, email, first_name, last_name, age, gender, phone, created_at FROM users WHERE id = ?";
    const results = await query(sql, [userId]);
    return results.length > 0 ? results[0] : null;
  },

  /**
   * Update user profile information
   * @param {number} userId - User ID
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object>} Updated user
   */
  update: async (userId, updateData) => {
    const allowedFields = ["first_name", "last_name", "age", "gender", "phone"];
    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (updates.length === 0) return User.findById(userId);

    values.push(userId);
    const sql = `UPDATE users SET ${updates.join(", ")} WHERE id = ?`;
    await query(sql, values);
    return User.findById(userId);
  },

  /**
   * Delete user account (cascades to health records)
   * @param {number} userId - User ID
   * @returns {Promise<boolean>} Success status
   */
  delete: async (userId) => {
    const sql = "DELETE FROM users WHERE id = ?";
    const result = await query(sql, [userId]);
    return result.affectedRows > 0;
  },

  /**
   * Check if user exists by email
   * @param {string} email - User email
   * @returns {Promise<boolean>} True if user exists
   */
  emailExists: async (email) => {
    const user = await User.findByEmail(email);
    return user !== null;
  },
};

module.exports = User;
