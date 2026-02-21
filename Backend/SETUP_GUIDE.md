# Coaching Class Backend - Setup Guide

## Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
cd Backend
npm install
```

### Step 2: Setup Database
```bash
# Open MySQL and run
mysql -u root -p < database.sql

# Or manually:
mysql -u root -p
mysql> source database.sql;
```

### Step 3: Configure Environment
```bash
cp .env.example .env

# Edit .env file with your database credentials:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=coaching_app

JWT_SECRET=your_super_secret_key_change_in_production
```

### Step 4: Start Server
```bash
npm run dev
```

Server will run on **http://localhost:5000**

---

## Detailed Setup Guide

### Prerequisites
- **Node.js**: v14 or higher - [Download](https://nodejs.org/)
- **MySQL**: v5.7 or higher - [Download](https://www.mysql.com/downloads/)
- **npm** or **yarn**: Comes with Node.js

### Step 1: Create Project Directory (Already Done)
```bash
# Project structure:
Backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── uploads/
├── server.js
├── database.sql
├── package.json
└── .env.example
```

### Step 2: Install All Dependencies
```bash
cd Backend
npm install
```

This installs:
- `express` - Web framework
- `mysql2` - MySQL driver with promise support
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing
- `multer` - File uploads
- `cors` - Cross-origin requests
- `express-validator` - Input validation
- `dotenv` - Environment variables
- `nodemon` - Auto-restart (dev only)

### Step 3: Setup MySQL Database

#### Option A: Using SQL File
```bash
mysql -u root -p coaching_app < database.sql
```

#### Option B: Manual Setup
```bash
# Login to MySQL
mysql -u root -p

# Run these commands:
CREATE DATABASE IF NOT EXISTS coaching_app;

USE coaching_app;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') DEFAULT 'student',
  profile_image VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT,
  price DECIMAL(10, 2) DEFAULT 0,
  isFree BOOLEAN DEFAULT 1,
  thumbnail VARCHAR(500),
  rating DECIMAL(3, 2) DEFAULT 0,
  enroll_count INT DEFAULT 0,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_created_by (created_by),
  INDEX idx_enroll_count (enroll_count),
  INDEX idx_rating (rating),
  INDEX idx_isFree (isFree)
);

-- Create enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  payment_status BOOLEAN DEFAULT 0,
  completed BOOLEAN DEFAULT 0,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE KEY unique_enrollment (user_id, course_id),
  INDEX idx_user_id (user_id),
  INDEX idx_course_id (course_id),
  INDEX idx_completed (completed)
);

-- Create videos table
CREATE TABLE IF NOT EXISTS videos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT,
  video_url VARCHAR(500) NOT NULL,
  duration INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_course_id (course_id)
);

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_course_id (course_id)
);
```

### Step 4: Create .env File
```bash
cp .env.example .env
```

Edit `.env` file:
```
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=coaching_app
DB_PORT=3306

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d

# Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=52428800

# Server
BASE_URL=http://localhost:5000
```

### Step 5: Create Upload Directories
```bash
# These are created automatically, but you can create them manually:
mkdir -p uploads/thumbnails
mkdir -p uploads/videos
mkdir -p uploads/notes
mkdir -p uploads/profile
```

### Step 6: Start the Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

You should see:
```
Server running on port 5000
Environment: development
```

### Step 7: Test the API
```bash
# Health check
curl http://localhost:5000/api/health

# Response
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Testing with Postman

### Import Postman Collection
1. Open Postman
2. Click **Import**
3. Select `Postman_Collection.json` from the Backend folder
4. All API endpoints will be imported

### Set Variables
1. Go to **Variables** tab in Postman
2. Set `base_url`: `http://localhost:5000`
3. After login, copy the token and set in `admin_token` and `student_token`

### Test Registration
1. Go to **Authentication** → **Register Admin**
2. Click **Send**
3. Copy the `token` from response
4. Paste in `admin_token` variable

### Test Login
1. Go to **Authentication** → **Login**
2. Change email/password if needed
3. Click **Send**
4. Copy token and set as variable

---

## File Structure Explanation

```
Backend/
│
├── config/              # Configuration files
│   ├── database.js     # MySQL connection pool
│   └── multer.js       # File upload configuration
│
├── controllers/        # Business logic
│   ├── AuthController.js        # Auth logic (register, login)
│   ├── CourseController.js      # Course CRUD operations
│   ├── EnrollmentController.js  # Enrollment logic
│   ├── VideoController.js       # Video upload/management
│   ├── NotesController.js       # Notes upload/management
│   └── StudentController.js     # Leaderboard logic
│
├── middleware/         # Express middleware
│   ├── auth.js         # JWT verification & role checks
│   └── validation.js   # Input validation rules
│
├── models/             # Database operations (ORM-like)
│   ├── UserModel.js           # User queries
│   ├── CourseModel.js         # Course queries
│   ├── EnrollmentModel.js     # Enrollment queries
│   ├── VideoModel.js          # Video queries
│   └── NotesModel.js          # Notes queries
│
├── routes/             # API endpoints
│   ├── auth.js         # /api/auth/*
│   ├── courses.js      # /api/courses/*
│   ├── enrollments.js  # /api/enroll/*
│   ├── videos.js       # /api/videos/*
│   ├── notes.js        # /api/notes/*
│   └── students.js     # /api/students/*
│
├── uploads/            # File storage (created automatically)
│   ├── thumbnails/     # Course thumbnails
│   ├── videos/         # Course videos
│   ├── notes/          # Course notes (PDFs)
│   └── profile/        # User profile images
│
├── server.js           # Main entry point
├── database.sql        # Database schema & initial data
├── package.json        # Dependencies
├── .env.example        # Environment template
├── .env                # Environment config (never commit)
├── README.md           # Full documentation
├── SETUP_GUIDE.md      # This file
└── Postman_Collection.json  # API test collection
```

---

## Common Issues & Solutions

### Issue 1: MySQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution:**
- Ensure MySQL server is running
- Check credentials in `.env`
- Verify database name exists

### Issue 2: Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution:**
```bash
# Find process on port 5000
netstat -ano | findstr :5000  # Windows
lsof -i :5000                  # Mac/Linux

# Kill the process (Windows)
taskkill /PID <PID> /F

# Kill the process (Mac/Linux)
kill -9 <PID>
```

### Issue 3: File Upload Error
```
ENOENT: no such file or directory
```
**Solution:**
- Ensure `uploads` directory exists
- Create it manually: `mkdir -p uploads/{thumbnails,videos,notes,profile}`
- Check file permissions

### Issue 4: JWT Token Not Working
```
Invalid or expired token
```
**Solution:**
- Verify `JWT_SECRET` is set in `.env`
- Check token format: `Bearer <token>`
- Verify token hasn't expired

### Issue 5: CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
- CORS is already enabled
- If issues persist, add frontend URL to allowed origins in server.js:
```javascript
app.use(cors({
  origin: 'http://localhost:3000'
}));
```

---

## Database Connection Test

Create a test file `test-db.js`:
```javascript
const pool = require('./config/database');

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to database');
    connection.release();
  } catch (error) {
    console.log('❌ Connection failed:', error.message);
  }
}

testConnection();
```

Run:
```bash
node test-db.js
```

---

## API Testing Examples

### Example 1: Create Free Course
```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -F "title=Free JavaScript Course" \
  -F "description=Learn JavaScript for free" \
  -F "price=0" \
  -F "isFree=true" \
  -F "thumbnail=@path/to/thumbnail.jpg"
```

### Example 2: Enroll in Course
```bash
curl -X POST http://localhost:5000/api/enroll/1 \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"payment_status": true}'
```

### Example 3: Get My Courses
```bash
curl -X GET http://localhost:5000/api/enroll/my-courses \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN"
```

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|------------|
| PORT | No | 5000 | Server port |
| NODE_ENV | No | development | Environment mode |
| DB_HOST | Yes | localhost | MySQL hostname |
| DB_USER | Yes | root | MySQL username |
| DB_PASSWORD | Yes | (none) | MySQL password |
| DB_NAME | No | coaching_app | Database name |
| DB_PORT | No | 3306 | MySQL port |
| JWT_SECRET | Yes | (required) | Secret key for JWT |
| JWT_EXPIRE | No | 7d | Token expiration time |
| UPLOAD_PATH | No | ./uploads | Upload directory |
| MAX_FILE_SIZE | No | 52428800 | Max file size (bytes) |
| BASE_URL | No | http://localhost:5000 | API base URL |

---

## Development Tips

### Use Nodemon for Development
Nodemon auto-restarts server on file changes:
```bash
npm run dev
```

### Debug Mode
Add `console.log()` statements or use debugger:
```bash
node --inspect server.js
```

### Check Database
```bash
mysql -u root -p coaching_app
mysql> SELECT * FROM users;
mysql> SELECT * FROM courses;
```

### View Upload Directory
```bash
# See uploaded files
ls -la uploads/
ls -la uploads/thumbnails/
ls -la uploads/videos/
ls -la uploads/notes/
```

### Monitor Server Logs
```bash
npm run dev

# Look for errors in console
```

---

## Next Steps

1. ✅ Setup complete!
2. 📚 Read [README.md](./README.md) for full API documentation
3. 📮 Import [Postman_Collection.json](./Postman_Collection.json) for testing
4. 🧪 Test all endpoints in Postman
5. 🚀 Deploy when ready

---

## Deployment Checklist

- [ ] Set `NODE_ENV=production` in `.env`
- [ ] Change `JWT_SECRET` to a strong value
- [ ] Test all API endpoints
- [ ] Setup HTTPS/SSL
- [ ] Configure database backups
- [ ] Setup monitoring and logging
- [ ] Configure firewall rules
- [ ] Test file uploads
- [ ] Verify database indexes
- [ ] Create admin backup user

---

## Support & Troubleshooting

- 📖 Check [README.md](./README.md) for full documentation
- 🔍 Check console logs for errors
- 📝 Review API responses for error messages
- 💬 Check database directly for data verification

---

**Happy Coding! 🚀**

For questions or issues, check the README.md file or review the code comments.
