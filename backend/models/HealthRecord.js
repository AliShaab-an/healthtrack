const { query } = require("../config/database");

/**
 * HealthRecord Model - Handles all health record database operations
 * Maintains relationship with User entity via user_id foreign key
 */
const HealthRecord = {
  /**
   * Create a new health record
   * @param {number} userId - User ID (foreign key)
   * @param {Object} recordData - Record data {recordType, activityName, durationMinutes, caloriesBurned, heartRate, bloodPressure, weightKg, notes}
   * @returns {Promise<Object>} Created health record with id
   */
  create: async (userId, recordData) => {
    const {
      recordType,
      activityName,
      durationMinutes,
      caloriesBurned,
      heartRate,
      bloodPressure,
      weightKg,
      notes,
    } = recordData;

    const sql = `
      INSERT INTO health_records 
      (user_id, record_type, activity_name, duration_minutes, calories_burned, heart_rate, blood_pressure, weight_kg, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      userId,
      recordType,
      activityName || null,
      durationMinutes || null,
      caloriesBurned || null,
      heartRate || null,
      bloodPressure || null,
      weightKg || null,
      notes || null,
    ]);

    return { id: result.insertId, userId, ...recordData };
  },

  /**
   * Get health record by ID (with user ownership validation)
   * @param {number} recordId - Health record ID
   * @param {number} userId - User ID (for ownership check)
   * @returns {Promise<Object|null>} Health record or null
   */
  findById: async (recordId, userId = null) => {
    let sql = "SELECT * FROM health_records WHERE id = ?";
    const params = [recordId];

    if (userId) {
      sql += " AND user_id = ?";
      params.push(userId);
    }

    const results = await query(sql, params);
    return results.length > 0 ? results[0] : null;
  },

  /**
   * Get all health records for a user
   * @param {number} userId - User ID
   * @param {Object} options - Query options {limit, offset, sortBy}
   * @returns {Promise<Array>} Array of health records
   */
  findByUserId: async (userId, options = {}) => {
    const limit = options.limit || 50;
    const offset = options.offset || 0;
    const sortBy = options.sortBy || "recorded_date DESC";

    const sql = `
      SELECT * FROM health_records 
      WHERE user_id = ? 
      ORDER BY ${sortBy}
      LIMIT ? OFFSET ?
    `;

    return await query(sql, [userId, limit, offset]);
  },

  /**
   * Get total count of health records for a user
   * @param {number} userId - User ID
   * @returns {Promise<number>} Count of records
   */
  countByUserId: async (userId) => {
    const sql =
      "SELECT COUNT(*) as total FROM health_records WHERE user_id = ?";
    const results = await query(sql, [userId]);
    return results[0].total;
  },

  /**
   * Update a health record
   * @param {number} recordId - Health record ID
   * @param {number} userId - User ID (for ownership check)
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object|null>} Updated record or null if not found
   */
  update: async (recordId, userId, updateData) => {
    // Verify ownership before update
    const existingRecord = await HealthRecord.findById(recordId, userId);
    if (!existingRecord) return null;

    const allowedFields = [
      "record_type",
      "activity_name",
      "duration_minutes",
      "calories_burned",
      "heart_rate",
      "blood_pressure",
      "weight_kg",
      "notes",
    ];

    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (updates.length === 0) return HealthRecord.findById(recordId, userId);

    values.push(recordId);
    values.push(userId);

    const sql = `UPDATE health_records SET ${updates.join(
      ", "
    )} WHERE id = ? AND user_id = ?`;
    await query(sql, values);

    return HealthRecord.findById(recordId, userId);
  },

  /**
   * Delete a health record
   * @param {number} recordId - Health record ID
   * @param {number} userId - User ID (for ownership check)
   * @returns {Promise<boolean>} Success status
   */
  delete: async (recordId, userId) => {
    const sql = "DELETE FROM health_records WHERE id = ? AND user_id = ?";
    const result = await query(sql, [recordId, userId]);
    return result.affectedRows > 0;
  },

  /**
   * Get health records filtered by type (e.g., 'exercise', 'measurement')
   * @param {number} userId - User ID
   * @param {string} recordType - Type of record
   * @returns {Promise<Array>} Filtered health records
   */
  findByType: async (userId, recordType) => {
    const sql = `
      SELECT * FROM health_records 
      WHERE user_id = ? AND record_type = ?
      ORDER BY recorded_date DESC
    `;
    return await query(sql, [userId, recordType]);
  },
};

module.exports = HealthRecord;
