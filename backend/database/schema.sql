/**
 * DATABASE SCHEMA FOR HEALTH TRACKING SYSTEM
 * This script creates two related tables: Users and HealthRecords
 * with proper foreign key relationship
 */

-- Create Users table (stores user account information)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  age INT,
  gender ENUM('male', 'female', 'other'),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- Create HealthRecords table (stores health-related tracking data)
CREATE TABLE IF NOT EXISTS health_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  record_type VARCHAR(50) NOT NULL,
  activity_name VARCHAR(100),
  duration_minutes INT,
  calories_burned INT,
  heart_rate INT,
  blood_pressure VARCHAR(20),
  weight_kg DECIMAL(5,2),
  notes TEXT,
  recorded_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_recorded_date (recorded_date)
);

-- Optional: Create indexes for better query performance
CREATE INDEX idx_health_records_user_date ON health_records(user_id, recorded_date DESC);
