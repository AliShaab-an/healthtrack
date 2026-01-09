const User = require("../models/User");

/**
 * User Controller
 * Handles user profile operations
 */
const userController = {
  /**
   * Get user profile information
   * - Protected route (requires JWT authentication)
   * - Returns profile without sensitive data
   *
   * GET /api/user/profile
   */
  getProfile: async (req, res, next) => {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Profile retrieved successfully",
        data: {
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update user profile information
   * - Protected route (requires JWT authentication)
   * - Allows updating firstName, lastName, age, gender, phone
   *
   * PUT /api/user/profile
   */
  updateProfile: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const updateData = req.body;

      // Map camelCase to snake_case for database
      const dbUpdateData = {};
      if (updateData.firstName) dbUpdateData.first_name = updateData.firstName;
      if (updateData.lastName) dbUpdateData.last_name = updateData.lastName;
      if (updateData.age) dbUpdateData.age = updateData.age;
      if (updateData.gender) dbUpdateData.gender = updateData.gender;
      if (updateData.phone) dbUpdateData.phone = updateData.phone;

      const updatedUser = await User.update(userId, dbUpdateData);
      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: {
          user: updatedUser,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete user account
   * - Protected route (requires JWT authentication)
   * - Cascades to delete all user's health records
   *
   * DELETE /api/user/profile
   */
  deleteAccount: async (req, res, next) => {
    try {
      const userId = req.user.id;

      const success = await User.delete(userId);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Account deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = userController;
