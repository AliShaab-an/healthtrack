const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const config = require("../config/env");

/**
 * Authentication Controller
 * Handles user registration and login operations
 */
const authController = {
  /**
   * Register a new user account
   * - Validates input data
   * - Hashes password using bcrypt
   * - Creates user in database
   * - Returns JWT token
   *
   * POST /api/auth/register
   */
  register: async (req, res, next) => {
    try {
      const { email, password, firstName, lastName, age } = req.body;

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
        });
      }

      // Hash password with bcrypt (10 salt rounds for security)
      const passwordHash = await bcrypt.hash(password, 10);

      // Create user in database (only send fields that exist in database)
      const newUser = await User.create({
        email,
        passwordHash,
        firstName,
        lastName,
        age: age ? parseInt(age) : null,
        gender: null,
        phone: null,
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: newUser.id, email: newUser.email },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          user: newUser,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Login user and return JWT token
   * - Validates email and password
   * - Compares password with hash using bcrypt
   * - Returns JWT token for authenticated requests
   *
   * POST /api/auth/login
   */
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Compare provided password with stored hash
      const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
      );
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      // Return token and safe user info (without password)
      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.first_name,
            lastName: user.last_name,
          },
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = authController;
