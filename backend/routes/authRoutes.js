const express = require("express");
const { body, validationResult } = require("express-validator");
const authController = require("../controllers/authController");

const router = express.Router();

/**
 * Validation middleware for register endpoint
 * Ensures all required fields are present and valid
 */
const registerValidation = [
  body("email")
    .isEmail()
    .withMessage("Valid email is required")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("firstName").trim().notEmpty().withMessage("First name is required"),
  body("lastName").trim().notEmpty().withMessage("Last name is required"),
];

/**
 * Validation middleware for login endpoint
 */
const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Valid email is required")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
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
 * POST /api/auth/register
 * Register new user
 *
 * Request body:
 * {
 *   "email": "user@example.com",
 *   "password": "securePassword123",
 *   "firstName": "John",
 *   "lastName": "Doe",
 *   "age": 30,
 *   "gender": "male",
 *   "phone": "555-1234"
 * }
 *
 * Success response (201):
 * {
 *   "success": true,
 *   "message": "User registered successfully",
 *   "data": {
 *     "user": {
 *       "id": 1,
 *       "email": "user@example.com",
 *       "firstName": "John",
 *       "lastName": "Doe"
 *     },
 *     "token": "eyJhbGciOiJIUzI1NiIs..."
 *   }
 * }
 */
router.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  authController.register
);

/**
 * POST /api/auth/login
 * Login user and receive JWT token
 *
 * Request body:
 * {
 *   "email": "user@example.com",
 *   "password": "securePassword123"
 * }
 *
 * Success response (200):
 * {
 *   "success": true,
 *   "message": "Login successful",
 *   "data": {
 *     "user": {
 *       "id": 1,
 *       "email": "user@example.com",
 *       "firstName": "John",
 *       "lastName": "Doe"
 *     },
 *     "token": "eyJhbGciOiJIUzI1NiIs..."
 *   }
 * }
 */
router.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  authController.login
);

module.exports = router;
