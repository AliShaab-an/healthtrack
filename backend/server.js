const express = require("express");
const cors = require("cors");
const config = require("./config/env");
const { testConnection } = require("./config/database");
const errorHandler = require("./middlewares/errorHandler");

// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const healthRecordRoutes = require("./routes/healthRecordRoutes");

// Initialize Express app
const app = express();

/**
 * ============================================
 * MIDDLEWARE SETUP
 * ============================================
 */

// Enable CORS to allow frontend communication
// Frontend at http://localhost:3000 can communicate with backend at http://localhost:5000
app.use(cors(config.cors));

// Parse incoming JSON request bodies
app.use(express.json());

// Parse incoming URL-encoded request bodies (form data)
app.use(express.urlencoded({ extended: true }));

/**
 * ============================================
 * ROUTES
 * ============================================
 */

// Health check endpoint (no authentication required)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Health Tracking System Backend is running",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
// POST /api/auth/register - Create new user account
// POST /api/auth/login - Login and receive JWT token
app.use("/api/auth", authRoutes);

// User routes (all protected)
// GET /api/user/profile - Get user profile
// PUT /api/user/profile - Update user profile
// DELETE /api/user/profile - Delete user account
app.use("/api/user", userRoutes);

// Health Records routes (all protected)
// POST /api/health-records - Create health record
// GET /api/health-records - Get all health records
// GET /api/health-records/:id - Get specific health record
// PUT /api/health-records/:id - Update health record
// DELETE /api/health-records/:id - Delete health record
// GET /api/health-records/type/:type - Get records by type
app.use("/api/health-records", healthRecordRoutes);

/**
 * ============================================
 * ERROR HANDLING
 * ============================================
 */

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
    path: req.originalUrl,
  });
});

// Global error handler (should be last)
app.use(errorHandler);

/**
 * ============================================
 * SERVER STARTUP
 * ============================================
 */

const PORT = config.server.port;
const NODE_ENV = config.server.nodeEnv;

// Start server and test database connection
const startServer = async () => {
  try {
    // Test MySQL connection (non-blocking - server starts even if DB is unavailable)
    const dbConnected = await testConnection();

    app.listen(PORT, () => {
      console.log(`\n✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Environment: ${NODE_ENV}`);
      console.log(`✓ CORS enabled for: ${config.cors.origin}`);
      if (!dbConnected) {
        console.log("\n⚠️  Database not connected. Set up MySQL:");
        console.log("   1. Start MySQL server");
        console.log(
          "   2. Create database: mysql -u root -p < database/schema.sql"
        );
      }
      console.log("\n📚 API Documentation:");
      console.log("   GET    /api/health - Health check");
      console.log("   POST   /api/auth/register - Register user");
      console.log("   POST   /api/auth/login - Login user");
      console.log("   GET    /api/user/profile - Get user profile (protected)");
      console.log(
        "   PUT    /api/user/profile - Update user profile (protected)"
      );
      console.log(
        "   DELETE /api/user/profile - Delete user account (protected)"
      );
      console.log(
        "   POST   /api/health-records - Create health record (protected)"
      );
      console.log(
        "   GET    /api/health-records - Get all records (protected)"
      );
      console.log(
        "   GET    /api/health-records/:id - Get record by id (protected)"
      );
      console.log(
        "   PUT    /api/health-records/:id - Update record (protected)"
      );
      console.log(
        "   DELETE /api/health-records/:id - Delete record (protected)"
      );
      console.log(
        "   GET    /api/health-records/type/:type - Get by type (protected)\n"
      );
    });
  } catch (error) {
    console.error("\n✗ Failed to start server:", error.message);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app;
