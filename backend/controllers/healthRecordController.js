const HealthRecord = require("../models/HealthRecord");

/**
 * Health Record Controller
 * Handles CRUD operations for health records with user ownership validation
 */
const healthRecordController = {
  /**
   * Create a new health record
   * - Protected route (requires JWT authentication)
   * - Associates record with authenticated user
   *
   * POST /api/health-records
   * Body: {
   *   recordType: 'exercise' | 'measurement' | 'symptom',
   *   activityName?: string,
   *   durationMinutes?: number,
   *   caloriesBurned?: number,
   *   heartRate?: number,
   *   bloodPressure?: string,
   *   weightKg?: number,
   *   notes?: string
   * }
   */
  create: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const recordData = req.body;

      // Map camelCase to snake_case for database
      const dbData = {
        recordType: recordData.recordType,
        activityName: recordData.activityName,
        durationMinutes: recordData.durationMinutes,
        caloriesBurned: recordData.caloriesBurned,
        heartRate: recordData.heartRate,
        bloodPressure: recordData.bloodPressure,
        weightKg: recordData.weightKg,
        notes: recordData.notes,
      };

      const newRecord = await HealthRecord.create(userId, dbData);

      res.status(201).json({
        success: true,
        message: "Health record created successfully",
        data: {
          record: newRecord,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get all health records for authenticated user
   * - Protected route (requires JWT authentication)
   * - Supports pagination and filtering
   *
   * GET /api/health-records?limit=10&offset=0&sortBy=recorded_date
   */
  getAll: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const {
        limit = 50,
        offset = 0,
        sortBy = "recorded_date DESC",
      } = req.query;

      // Validate query parameters
      const safeLimit = Math.min(parseInt(limit) || 50, 100);
      const safeOffset = Math.max(parseInt(offset) || 0, 0);

      const records = await HealthRecord.findByUserId(userId, {
        limit: safeLimit,
        offset: safeOffset,
        sortBy,
      });

      const total = await HealthRecord.countByUserId(userId);

      res.status(200).json({
        success: true,
        message: "Health records retrieved successfully",
        data: {
          records,
          pagination: {
            total,
            limit: safeLimit,
            offset: safeOffset,
            pages: Math.ceil(total / safeLimit),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get single health record by ID
   * - Protected route (requires JWT authentication)
   * - Verifies user ownership before returning
   *
   * GET /api/health-records/:id
   */
  getById: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const recordId = parseInt(req.params.id);

      if (isNaN(recordId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      const record = await HealthRecord.findById(recordId, userId);
      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Health record not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Health record retrieved successfully",
        data: {
          record,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update health record
   * - Protected route (requires JWT authentication)
   * - Verifies user ownership before updating
   *
   * PUT /api/health-records/:id
   */
  update: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const recordId = parseInt(req.params.id);
      const updateData = req.body;

      if (isNaN(recordId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      // Map camelCase to snake_case for database
      const dbUpdateData = {};
      if (updateData.recordType)
        dbUpdateData.record_type = updateData.recordType;
      if (updateData.activityName !== undefined)
        dbUpdateData.activity_name = updateData.activityName;
      if (updateData.durationMinutes !== undefined)
        dbUpdateData.duration_minutes = updateData.durationMinutes;
      if (updateData.caloriesBurned !== undefined)
        dbUpdateData.calories_burned = updateData.caloriesBurned;
      if (updateData.heartRate !== undefined)
        dbUpdateData.heart_rate = updateData.heartRate;
      if (updateData.bloodPressure !== undefined)
        dbUpdateData.blood_pressure = updateData.bloodPressure;
      if (updateData.weightKg !== undefined)
        dbUpdateData.weight_kg = updateData.weightKg;
      if (updateData.notes !== undefined) dbUpdateData.notes = updateData.notes;

      const updatedRecord = await HealthRecord.update(
        recordId,
        userId,
        dbUpdateData
      );
      if (!updatedRecord) {
        return res.status(404).json({
          success: false,
          message: "Health record not found or access denied",
        });
      }

      res.status(200).json({
        success: true,
        message: "Health record updated successfully",
        data: {
          record: updatedRecord,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete health record
   * - Protected route (requires JWT authentication)
   * - Verifies user ownership before deleting
   *
   * DELETE /api/health-records/:id
   */
  delete: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const recordId = parseInt(req.params.id);

      if (isNaN(recordId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      const success = await HealthRecord.delete(recordId, userId);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: "Health record not found or access denied",
        });
      }

      res.status(200).json({
        success: true,
        message: "Health record deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get health records by type
   * - Protected route (requires JWT authentication)
   * - Filters records by recordType (e.g., 'exercise', 'measurement')
   *
   * GET /api/health-records/type/:type
   */
  getByType: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const recordType = req.params.type;

      const records = await HealthRecord.findByType(userId, recordType);

      res.status(200).json({
        success: true,
        message: `${recordType} records retrieved successfully`,
        data: {
          records,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = healthRecordController;
