# 🚀 Health Tracking Backend - Setup Guide

## Quick Start (5 minutes)

### 1. Prerequisites

- **Node.js** v16+ installed
- **MySQL** server running
- npm installed (comes with Node.js)

### 2. Install Dependencies

```bash
cd backend
npm install
```

### 3. Set Up MySQL Database

#### Option A: Using Command Line (Recommended)

```bash
# Start MySQL (Windows)
net start MySQL80

# Or macOS:
brew services start mysql-server

# Or Linux:
sudo systemctl start mysql

# Create database and tables
mysql -u root -p < database/schema.sql
# Leave password blank if you don't have one set
```

#### Option B: Using MySQL Workbench or phpMyAdmin

1. Open MySQL Workbench
2. Create new schema: `CREATE DATABASE healthtrack_db;`
3. Select the schema and execute `backend/database/schema.sql`

### 4. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=healthtrack_db
```

### 5. Start the Backend Server

```bash
npm start
```

You should see:

```
✓ Server running on http://localhost:5000
✓ Database connected successfully
```

---

## 📝 Environment Variables

### Required for Local Development

```env
DB_HOST=localhost           # MySQL host
DB_USER=root               # MySQL username
DB_PASSWORD=               # MySQL password (empty if none)
DB_NAME=healthtrack_db     # Database name
PORT=5000                  # Server port
JWT_SECRET=your_secret_key # Change in production!
CORS_ORIGIN=http://localhost:3000  # Frontend URL
```

### For Production (Render/Railway)

```env
DB_HOST=your-db-host.railway.app
DB_USER=postgres
DB_PASSWORD=your_generated_password
DB_NAME=healthtrack_db
PORT=5000
NODE_ENV=production
JWT_SECRET=generate_a_long_random_string_here
CORS_ORIGIN=https://your-frontend.vercel.app
```

---

## 🧪 Testing the API

### Test 1: Health Check (No Auth Required)

```bash
curl http://localhost:5000/api/health
```

Expected Response:

```json
{
  "success": true,
  "message": "Health Tracking System Backend is running",
  "timestamp": "2024-01-10T15:30:00.000Z"
}
```

### Test 2: Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

Expected Response (201):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "test@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Test 3: Login User

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

### Test 4: Get User Profile (Protected)

```bash
curl -X GET http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test 5: Create Health Record

```bash
curl -X POST http://localhost:5000/api/health-records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "recordType": "exercise",
    "activityName": "Running",
    "durationMinutes": 30,
    "caloriesBurned": 300,
    "notes": "Morning jog"
  }'
```

---

## 🔧 Troubleshooting

### Error: "Database connection failed"

**Cause**: MySQL server not running or wrong credentials

**Solution**:

```bash
# Check if MySQL is running (Windows)
Get-Service MySQL80

# Start MySQL (Windows)
net start MySQL80

# Or use macOS:
brew services start mysql-server

# Verify credentials in .env match your MySQL setup
# Default is:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
```

### Error: "Port 5000 already in use"

**Cause**: Another process using port 5000

**Solution**:

```bash
# Change PORT in .env to 5001, 5002, etc.
# Or kill the process using port 5000:

# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :5000
kill -9 <PID>
```

### Error: "CORS error"

**Cause**: Frontend URL doesn't match CORS_ORIGIN

**Solution**:
Update `.env`:

```env
CORS_ORIGIN=http://localhost:3000
# or your actual frontend URL
```

### Error: "Validation error"

**Cause**: Invalid input data

**Solution**: Check:

- Email format is valid
- Password is at least 6 characters
- Required fields (firstName, lastName) are provided
- Health record type is one of: exercise, measurement, symptom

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

### Health Records Table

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
  recorded_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 📚 Project Structure

```
backend/
├── config/              # Configuration files
│   ├── database.js      # MySQL connection pool
│   └── env.js          # Environment loader
├── controllers/         # Business logic
│   ├── authController.js
│   ├── userController.js
│   └── healthRecordController.js
├── middlewares/         # Express middlewares
│   ├── authMiddleware.js
│   └── errorHandler.js
├── models/             # Database queries
│   ├── User.js
│   └── HealthRecord.js
├── routes/             # API route definitions
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── healthRecordRoutes.js
├── database/
│   └── schema.sql      # Database schema
├── server.js           # Main Express app
├── package.json        # Dependencies
├── .env                # Environment variables (git ignored)
├── .env.example        # Environment template
└── README.md           # Full API documentation
```

---

## 🚢 Deployment

### Render.com

1. Create MySQL database on Railway
2. Create Web Service on Render
3. Connect GitHub repository
4. Set environment variables (DB credentials, JWT_SECRET, etc.)
5. Deploy - Render runs `npm install` and `npm start`

### Railway.app

1. Create new project
2. Add MySQL plugin
3. Connect GitHub repo
4. Railway auto-provides DATABASE_URL
5. Deploy

### Heroku (Legacy)

```bash
heroku create your-app-name
heroku addons:create cleardb:ignite
heroku config:set JWT_SECRET=your_secret
git push heroku main
```

---

## 🔐 Security Checklist

✅ Passwords hashed with bcrypt (10 rounds)
✅ JWT tokens for authentication
✅ Input validation on all endpoints
✅ SQL injection prevention (parameterized queries)
✅ User ownership validation (can only access own data)
✅ CORS configured
✅ Error messages don't leak sensitive data
✅ Environment variables for secrets

---

## 📖 API Documentation

See **README.md** for complete API documentation with all endpoints, request/response examples, and error codes.

---

## ✨ Features

✅ User Registration & Login
✅ JWT-based Authentication
✅ User Profile Management
✅ Health Record CRUD
✅ Input Validation
✅ Error Handling
✅ CORS Support
✅ Pagination
✅ Record Filtering by Type
✅ Production Ready

---

## 💡 Tips

1. **Development Mode**: Use `npm run dev` for auto-reload (requires nodemon)
2. **API Testing**: Use Postman, Insomnia, or cURL
3. **Database**: Keep development and production databases separate
4. **JWT Secret**: Generate strong random string for production
5. **CORS**: Update for your frontend domain
6. **Logging**: Check server console for detailed error messages

---

## 📧 Support

For issues or questions:

1. Check the README.md for complete API docs
2. Review error messages in server console
3. Verify MySQL is running and credentials are correct
4. Check .env file has all required variables

---

**Happy Coding!** 🎓
