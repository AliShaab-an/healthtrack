const mysql = require("mysql2/promise");
const config = require("./env");

/**
 * Create a MySQL connection pool for handling multiple database connections
 * Using promise-based API for async/await support
 */
const pool = mysql.createPool(config.database);

/**
 * Test database connection and log connection status
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✓ Database connected successfully");
    connection.release();
    return true;
  } catch (error) {
    console.error("✗ Database connection warning:", error.message);
    console.error("  Ensure MySQL is running: npm run db:setup");
    console.error(
      "  Or start MySQL manually and run: mysql -u root < database/schema.sql"
    );
    return false;
  }
};

module.exports = {
  pool,
  testConnection,
  /**
   * Execute a query with parameters (prevents SQL injection)
   * @param {string} query - SQL query with ? placeholders
   * @param {Array} params - Parameters to substitute
   * @returns {Promise} Query result
   */
  query: async (query, params = []) => {
    const connection = await pool.getConnection();
    try {
      const [results] = await connection.execute(query, params);
      return results;
    } finally {
      connection.release();
    }
  },
};
