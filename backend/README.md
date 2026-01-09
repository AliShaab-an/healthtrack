# Health Tracking System - Backend API Documentation

## Project Overview

A complete backend for a Health Tracking System built with **Node.js**, **Express**, and **MySQL**. This project implements full user authentication with JWT, CRUD operations for health records, and follows professional development practices.

**Course**: CSCI426 - Advanced Web Programming (Phase 2)

---

## 🛠 Tech Stack

- **Runtime**: Node.js (v16+)
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Environment Variables**: dotenv
- **Cross-Origin**: CORS

---

## 📁 Project Structure

```
backend/
├── config/
│   ├── database.js          # MySQL connection pool and utilities
│   └── env.js               # Environment configuration loader
├── controllers/
│   ├── authController.js    # Authentication logic (register, login)
│   ├── userController.js    # User profile operations
│   └── healthRecordController.js  # Health record CRUD operations
├── middlewares/
│   ├── authMiddleware.js    # JWT verification middleware
│   └── errorHandler.js      # Global error handling
├── models/
│   ├── User.js              # User database queries
│   └── HealthRecord.js      # HealthRecord database queries
├── routes/
│   ├── authRoutes.js        # Authentication endpoints
│   ├── userRoutes.js        # User profile endpoints
│   └── healthRecordRoutes.js # Health record endpoints
├── database/
│   └── schema.sql           # MySQL table definitions
├── server.js                # Express app initialization
├── package.json             # Project dependencies
├── .env.example             # Environment variables template
└── README.md                # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v16 or higher
- **MySQL** 8.0 or higher
- npm or yarn

### Installation

1. **Clone or navigate to the project**

```bash
cd healthtrack1/backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Create MySQL database and tables**

```bash
mysql -u root -p
mysql> CREATE DATABASE healthtrack_db;
mysql> USE healthtrack_db;
mysql> SOURCE database/schema.sql;
```

4. **Set up environment variables**

```bash
cp .env.example .env
# Edit .env with your database credentials
```

Example `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=healthtrack_db
PORT=5000
JWT_SECRET=your_super_secret_key
CORS_ORIGIN=http://localhost:3000
```

5. **Start the server**

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

---

## 📚 API Endpoints

All endpoints return JSON responses with this structure:

```json
{
  "success": true,
  "message": "Descriptive message",
  "data": {
    /* endpoint-specific data */
  }
}
```

### Authentication Endpoints

#### 1. Register User

**POST** `/api/auth/register`

Create a new user account.

**Request:**

```json
{
  "email": "john@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "age": 30,
  "gender": "male",
  "phone": "555-1234"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

#### 2. Login User

**POST** `/api/auth/login`

Login user and receive JWT token.

**Request:**

```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### User Profile Endpoints (Protected)

All endpoints require `Authorization: Bearer {token}` header.

#### 3. Get User Profile

**GET** `/api/user/profile`

Get authenticated user's profile information.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "age": 30,
      "gender": "male",
      "phone": "555-1234",
      "created_at": "2024-01-10T12:00:00.000Z"
    }
  }
}
```

---

#### 4. Update User Profile

**PUT** `/api/user/profile`

Update user profile information.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request:**

```json
{
  "firstName": "Jane",
  "age": 31,
  "phone": "555-5678"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "first_name": "Jane",
      "last_name": "Doe",
      "age": 31,
      "gender": "male",
      "phone": "555-5678",
      "created_at": "2024-01-10T12:00:00.000Z"
    }
  }
}
```

---

#### 5. Delete User Account

**DELETE** `/api/user/profile`

Delete user account and all associated health records (cascading delete).

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

---

### Health Records Endpoints (Protected)

All endpoints require `Authorization: Bearer {token}` header.

#### 6. Create Health Record

**POST** `/api/health-records`

Create a new health record.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request:**

```json
{
  "recordType": "exercise",
  "activityName": "Running",
  "durationMinutes": 30,
  "caloriesBurned": 300,
  "notes": "Morning jog in the park"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Health record created successfully",
  "data": {
    "record": {
      "id": 1,
      "userId": 1,
      "recordType": "exercise",
      "activityName": "Running",
      "durationMinutes": 30,
      "caloriesBurned": 300,
      "heartRate": null,
      "bloodPressure": null,
      "weightKg": null,
      "notes": "Morning jog in the park"
    }
  }
}
```

---

#### 7. Get All Health Records

**GET** `/api/health-records`

Get all health records with pagination.

**Query Parameters:**

- `limit` - Records per page (default: 50, max: 100)
- `offset` - Records to skip (default: 0)
- `sortBy` - Sort field and order (default: "recorded_date DESC")

**Example:**

```
GET /api/health-records?limit=10&offset=0&sortBy=recorded_date DESC
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Health records retrieved successfully",
  "data": {
    "records": [
      {
        "id": 1,
        "user_id": 1,
        "record_type": "exercise",
        "activity_name": "Running",
        "duration_minutes": 30,
        "calories_burned": 300,
        "heart_rate": null,
        "blood_pressure": null,
        "weight_kg": null,
        "notes": "Morning jog",
        "recorded_date": "2024-01-10T08:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 5,
      "limit": 10,
      "offset": 0,
      "pages": 1
    }
  }
}
```

---

#### 8. Get Health Record by ID

**GET** `/api/health-records/:id`

Get a specific health record by ID.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Health record retrieved successfully",
  "data": {
    "record": {
      "id": 1,
      "user_id": 1,
      "record_type": "exercise",
      "activity_name": "Running",
      "duration_minutes": 30,
      "calories_burned": 300,
      "heart_rate": null,
      "blood_pressure": null,
      "weight_kg": null,
      "notes": "Morning jog",
      "recorded_date": "2024-01-10T08:00:00.000Z"
    }
  }
}
```

---

#### 9. Update Health Record

**PUT** `/api/health-records/:id`

Update a health record.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request:**

```json
{
  "durationMinutes": 45,
  "caloriesBurned": 350,
  "notes": "Updated note - longer jog"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Health record updated successfully",
  "data": {
    "record": {
      "id": 1,
      "user_id": 1,
      "record_type": "exercise",
      "activity_name": "Running",
      "duration_minutes": 45,
      "calories_burned": 350,
      "heart_rate": null,
      "blood_pressure": null,
      "weight_kg": null,
      "notes": "Updated note - longer jog",
      "recorded_date": "2024-01-10T08:00:00.000Z"
    }
  }
}
```

---

#### 10. Delete Health Record

**DELETE** `/api/health-records/:id`

Delete a health record.

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Health record deleted successfully"
}
```

---

#### 11. Get Health Records by Type

**GET** `/api/health-records/type/:type`

Get health records filtered by type.

**Path Parameters:**

- `type` - One of: `exercise`, `measurement`, `symptom`

**Example:**

```
GET /api/health-records/type/exercise
```

**Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "exercise records retrieved successfully",
  "data": {
    "records": [
      {
        "id": 1,
        "user_id": 1,
        "record_type": "exercise",
        "activity_name": "Running",
        "duration_minutes": 30,
        "calories_burned": 300,
        "heart_rate": null,
        "blood_pressure": null,
        "weight_kg": null,
        "notes": "Morning jog",
        "recorded_date": "2024-01-10T08:00:00.000Z"
      }
    ]
  }
}
```

---

## 🔐 Authentication

### JWT Token Usage

1. **Register or Login** to receive a JWT token
2. **Add token to request headers**:

```javascript
Authorization: Bearer <your_jwt_token>
```

3. **Token expiration**: 7 days by default (configured in `.env`)

### Example JavaScript Fetch Request

```javascript
const token = localStorage.getItem("token"); // Get token from login response

fetch("http://localhost:5000/api/user/profile", {
  method: "GET",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
})
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
```

---

## 📊 Database Schema

### Users Table

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  age INT,
  gender ENUM('male', 'female', 'other'),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### HealthRecords Table

```sql
CREATE TABLE health_records (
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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🧪 Testing with Postman/cURL

### Register Example (cURL)

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login Example (cURL)

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Get Profile Example (cURL)

```bash
curl -X GET http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Create Health Record Example (cURL)

```bash
curl -X POST http://localhost:5000/api/health-records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -d '{
    "recordType": "exercise",
    "activityName": "Running",
    "durationMinutes": 30,
    "caloriesBurned": 300,
    "notes": "Morning jog"
  }'
```

---

## ✅ Input Validation

### Register/Login Validation

- **Email**: Must be valid email format
- **Password**: Minimum 6 characters
- **First Name**: Required, non-empty
- **Last Name**: Required, non-empty

### Health Record Validation

- **recordType**: Must be `exercise`, `measurement`, or `symptom`
- **durationMinutes**: Must be positive integer (if provided)
- **caloriesBurned**: Must be non-negative integer (if provided)
- **heartRate**: Must be between 30-250 bpm (if provided)
- **bloodPressure**: Must be in format `120/80` (if provided)
- **weightKg**: Must be between 20-500 kg (if provided)

### Error Response Example

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    },
    {
      "field": "password",
      "message": "Password must be at least 6 characters"
    }
  ]
}
```

---

## 🚢 Deployment

### Render.com

1. **Create MySQL database** on Railway or similar service
2. **Create new Web Service** on Render
3. **Connect to GitHub** and select this repository
4. **Set environment variables**:
   - `DB_HOST` - Your MySQL host
   - `DB_USER` - MySQL username
   - `DB_PASSWORD` - MySQL password
   - `DB_NAME` - Database name
   - `PORT` - 5000
   - `JWT_SECRET` - Strong random string
   - `CORS_ORIGIN` - Your frontend URL
   - `NODE_ENV` - production
5. **Deploy** - Render will automatically run `npm install` and `npm start`

### Railway.app

1. **Create new project** and connect GitHub repository
2. **Add MySQL plugin** to project
3. **Add environment variables** (Railway provides `DATABASE_URL`)
4. **Deploy** - Railway automatically builds and runs the app

---

## 📝 Security Features

✅ **Password Hashing**: bcrypt with 10 salt rounds
✅ **JWT Authentication**: Token-based stateless authentication
✅ **Input Validation**: Using express-validator
✅ **SQL Injection Prevention**: Parameterized queries
✅ **CORS**: Configurable cross-origin access
✅ **Ownership Verification**: Users can only access their own data
✅ **Error Handling**: Sensitive error details hidden in production

---

## 🔄 Entity Relationships

**Users** → **HealthRecords** (One-to-Many)

- Each user can have multiple health records
- Deleting a user cascades to delete all their health records
- Foreign key constraint ensures data integrity

---

## 📖 Code Quality

- **Async/Await**: All database operations use async/await
- **Comments**: Key functions and business logic are documented
- **Error Handling**: Comprehensive error handling with meaningful messages
- **Modular Structure**: Separation of concerns (routes, controllers, models)
- **Environment Variables**: Sensitive data stored in `.env`
- **Input Validation**: All inputs validated before database operations

---

## 📦 Dependencies

| Package             | Purpose                               |
| ------------------- | ------------------------------------- |
| `express`           | Web framework                         |
| `mysql2`            | MySQL database driver                 |
| `bcrypt`            | Password hashing                      |
| `jsonwebtoken`      | JWT token generation and verification |
| `dotenv`            | Environment variable management       |
| `cors`              | Cross-Origin Resource Sharing         |
| `express-validator` | Input validation                      |
| `nodemon`           | (Dev) Auto-reload on file changes     |

---

## 🐛 Troubleshooting

### MySQL Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution**: Ensure MySQL is running

```bash
# macOS
brew services start mysql-server

# Windows
net start MySQL80

# Linux
sudo systemctl start mysql
```

### JWT Token Expired

```
Error: "TokenExpiredError: jwt expired"
```

**Solution**: Login again to get a fresh token

### CORS Error

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution**: Update `CORS_ORIGIN` in `.env` to match your frontend URL

---

## 📧 Support

For questions or issues, contact your instructor or check project documentation.

---

**Last Updated**: January 2026  
**Version**: 1.0.0
