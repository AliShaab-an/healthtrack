const express = require("express");
const { body, validationResult } = require("express-validator");
const authMiddleware = require("../middlewares/authMiddleware");
const healthRecordController = require("../controllers/healthRecordController");

const router = express.Router();

/**
 * Validation middleware for creating/updating health records
 */
const healthRecordValidation = [
  body("recordType")
    .isIn(["exercise", "measurement", "symptom"])
    .withMessage("recordType must be exercise, measurement, or symptom"),
  body("activityName").optional().trim(),
  body("durationMinutes")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Duration must be a positive number"),
  body("caloriesBurned")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Calories burned must be a positive number"),
  body("heartRate")
    .optional()
    .isInt({ min: 30, max: 250 })
    .withMessage("Heart rate must be between 30 and 250"),
  body("bloodPressure")
    .optional()
    .matches(/^\d+\/\d+$/)
    .withMessage("Blood pressure must be in format: 120/80"),
  body("weightKg")
    .optional()
    .isFloat({ min: 20, max: 500 })
    .withMessage("Weight must be between 20 and 500 kg"),
  body("notes").optional().trim(),
];

/**
 * Middleware to handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * POST /api/health-records
 * Create a new health record
 * Requires: JWT token in Authorization header
 *
 * Request body:
 * {
 *   "recordType": "exercise",
 *   "activityName": "Running",
 *   "durationMinutes": 30,
 *   "caloriesBurned": 300,
 *   "notes": "Morning jog in the park"
 * }
 *
 * Success response (201):
 * {
 *   "success": true,
 *   "message": "Health record created successfully",
 *   "data": {
 *     "record": {
 *       "id": 1,
 *       "userId": 1,
 *       "recordType": "exercise",
 *       "activityName": "Running",
 *       "durationMinutes": 30,
 *       "caloriesBurned": 300,
 *       "heartRate": null,
 *       "bloodPressure": null,
 *       "weightKg": null,
 *       "notes": "Morning jog in the park"
 *     }
 *   }
 * }
 */
router.post(
  "/",
  authMiddleware,
  healthRecordValidation,
  handleValidationErrors,
  healthRecordController.create
);

/**
 * GET /api/health-records
 * Get all health records for authenticated user
 * Requires: JWT token in Authorization header
 * Query parameters:
 *   - limit: number of records per page (default: 50, max: 100)
 *   - offset: number of records to skip for pagination (default: 0)
 *   - sortBy: field and order to sort by (default: "recorded_date DESC")
 *
 * Example: GET /api/health-records?limit=10&offset=0&sortBy=recorded_date DESC
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Health records retrieved successfully",
 *   "data": {
 *     "records": [
 *       {
 *         "id": 1,
 *         "user_id": 1,
 *         "record_type": "exercise",
 *         "activity_name": "Running",
 *         "duration_minutes": 30,
 *         "calories_burned": 300,
 *         "heart_rate": null,
 *         "blood_pressure": null,
 *         "weight_kg": null,
 *         "notes": "Morning jog",
 *         "recorded_date": "2024-01-10T08:00:00.000Z"
 *       }
 *     ],
 *     "pagination": {
 *       "total": 5,
 *       "limit": 10,
 *       "offset": 0,
 *       "pages": 1
 *     }
 *   }
 * }
 */
router.get("/", authMiddleware, healthRecordController.getAll);

/**
 * GET /api/health-records/type/:type
 * Get health records filtered by type
 * Requires: JWT token in Authorization header
 * Path parameters:
 *   - type: 'exercise', 'measurement', or 'symptom'
 *
 * Example: GET /api/health-records/type/exercise
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "exercise records retrieved successfully",
 *   "data": {
 *     "records": [...]
 *   }
 * }
 */
router.get("/type/:type", authMiddleware, healthRecordController.getByType);

/**
 * GET /api/health-records/:id
 * Get single health record by ID
 * Requires: JWT token in Authorization header
 * Path parameters:
 *   - id: health record ID
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Health record retrieved successfully",
 *   "data": {
 *     "record": {
 *       "id": 1,
 *       "user_id": 1,
 *       "record_type": "exercise",
 *       "activity_name": "Running",
 *       "duration_minutes": 30,
 *       "calories_burned": 300,
 *       "heart_rate": null,
 *       "blood_pressure": null,
 *       "weight_kg": null,
 *       "notes": "Morning jog",
 *       "recorded_date": "2024-01-10T08:00:00.000Z"
 *     }
 *   }
 * }
 */
router.get("/:id", authMiddleware, healthRecordController.getById);

/**
 * PUT /api/health-records/:id
 * Update health record
 * Requires: JWT token in Authorization header
 * Path parameters:
 *   - id: health record ID
 *
 * Request body:
 * {
 *   "durationMinutes": 45,
 *   "caloriesBurned": 350,
 *   "notes": "Updated note"
 * }
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Health record updated successfully",
 *   "data": {
 *     "record": {
 *       "id": 1,
 *       "user_id": 1,
 *       "record_type": "exercise",
 *       "activity_name": "Running",
 *       "duration_minutes": 45,
 *       "calories_burned": 350,
 *       "heart_rate": null,
 *       "blood_pressure": null,
 *       "weight_kg": null,
 *       "notes": "Updated note",
 *       "recorded_date": "2024-01-10T08:00:00.000Z"
 *     }
 *   }
 * }
 */
router.put(
  "/:id",
  authMiddleware,
  healthRecordValidation,
  handleValidationErrors,
  healthRecordController.update
);

/**
 * DELETE /api/health-records/:id
 * Delete health record
 * Requires: JWT token in Authorization header
 * Path parameters:
 *   - id: health record ID
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Health record deleted successfully"
 * }
 */
router.delete("/:id", authMiddleware, healthRecordController.delete);

module.exports = router;
