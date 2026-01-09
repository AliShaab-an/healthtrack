const express = require("express");
const { body, validationResult } = require("express-validator");
const authMiddleware = require("../middlewares/authMiddleware");
const userController = require("../controllers/userController");

const router = express.Router();

/**
 * Validation middleware for profile update
 */
const updateProfileValidation = [
  body("firstName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty"),
  body("lastName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty"),
  body("age")
    .optional()
    .isInt({ min: 1, max: 150 })
    .withMessage("Age must be between 1 and 150"),
  body("gender")
    .optional()
    .isIn(["male", "female", "other"])
    .withMessage("Gender must be male, female, or other"),
  body("phone").optional().trim(),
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
 * GET /api/user/profile
 * Get authenticated user's profile
 * Requires: JWT token in Authorization header
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Profile retrieved successfully",
 *   "data": {
 *     "user": {
 *       "id": 1,
 *       "email": "user@example.com",
 *       "first_name": "John",
 *       "last_name": "Doe",
 *       "age": 30,
 *       "gender": "male",
 *       "phone": "555-1234",
 *       "created_at": "2024-01-10T12:00:00.000Z"
 *     }
 *   }
 * }
 */
router.get("/profile", authMiddleware, userController.getProfile);

/**
 * PUT /api/user/profile
 * Update authenticated user's profile
 * Requires: JWT token in Authorization header
 *
 * Request body:
 * {
 *   "firstName": "Jane",
 *   "lastName": "Smith",
 *   "age": 28,
 *   "gender": "female",
 *   "phone": "555-5678"
 * }
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Profile updated successfully",
 *   "data": {
 *     "user": {
 *       "id": 1,
 *       "email": "user@example.com",
 *       "first_name": "Jane",
 *       "last_name": "Smith",
 *       "age": 28,
 *       "gender": "female",
 *       "phone": "555-5678",
 *       "created_at": "2024-01-10T12:00:00.000Z"
 *     }
 *   }
 * }
 */
router.put(
  "/profile",
  authMiddleware,
  updateProfileValidation,
  handleValidationErrors,
  userController.updateProfile
);

/**
 * DELETE /api/user/profile
 * Delete authenticated user's account and all associated data
 * Requires: JWT token in Authorization header
 * Note: This cascades to delete all user's health records
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Account deleted successfully"
 * }
 */
router.delete("/profile", authMiddleware, userController.deleteAccount);

module.exports = router;
