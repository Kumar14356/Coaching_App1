# Coaching Class Backend API

A complete backend API for a coaching application built with Node.js, Express, and MySQL. Supports admin (teachers) and student roles with course management, enrollment, and progress tracking.

## Features

- ✅ JWT Authentication (Register & Login)
- ✅ Role-based Access Control (Admin/Student)
- ✅ Course Management (Create, Read, Update, Delete)
- ✅ Course Enrollment System
- ✅ Video Upload & Management
- ✅ PDF Notes Upload
- ✅ Student Progress Tracking
- ✅ Leaderboard (Top Students by Completed Courses)
- ✅ File Upload with Multer
- ✅ Input Validation
- ✅ Error Handling
- ✅ MySQL Database

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: Bcryptjs
- **File Upload**: Multer
- **Validation**: Express Validator

## Project Structure

```
Backend/
├── config/
│   ├── database.js       # MySQL connection pool
│   └── multer.js         # File upload configuration
├── controllers/
│   ├── AuthController.js        # Authentication logic
│   ├── CourseController.js      # Course management logic
│   ├── EnrollmentController.js  # Enrollment logic
│   ├── VideoController.js       # Video upload logic
│   ├── NotesController.js       # Notes upload logic
│   └── StudentController.js     # Student leaderboard logic
├── middleware/
│   ├── auth.js           # JWT verification & role checks
│   └── validation.js     # Input validation rules
├── models/
│   ├── UserModel.js      # User database operations
│   ├── CourseModel.js    # Course database operations
│   ├── EnrollmentModel.js# Enrollment database operations
│   ├── VideoModel.js     # Video database operations
│   └── NotesModel.js     # Notes database operations
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── courses.js        # Course routes
│   ├── enrollments.js    # Enrollment routes
│   ├── videos.js         # Video routes
│   ├── notes.js          # Notes routes
│   └── students.js       # Student routes
├── uploads/              # File storage
│   ├── thumbnails/
│   ├── videos/
│   ├── notes/
│   └── profile/
├── database.sql          # Database schema
├── .env.example          # Environment variables template
├── package.json          # Dependencies
├── server.js             # Server entry point
└── README.md             # This file
```

## Installation & Setup

### 1. Prerequisites

- Node.js (v14 or higher)
- MySQL Server (v5.7 or higher)
- npm or yarn

### 2. Clone & Install Dependencies

```bash
cd Backend
npm install
```

### 3. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database and tables
source database.sql;
```

### 4. Environment Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=coaching_app
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Multer Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=52428800

# Server
BASE_URL=http://localhost:5000
```

### 5. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will run on: `http://localhost:5000`

## API Documentation

### Authentication APIs

#### 1. Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // or "admin"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### 2. Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "profile_image": null,
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### 3. Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "profile_image": null,
    "created_at": "2024-01-01T12:00:00Z"
  }
}
```

---

### Course APIs (Student)

#### 1. Get Carousel Courses
```
GET /api/courses/carousel

Response:
{
  "success": true,
  "message": "Carousel courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "description": "Learn JS from scratch",
      "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
      "rating": 4.5,
      "enroll_count": 150,
      "price": 299.99,
      "isFree": false
    }
  ]
}
```

#### 2. Get Top Courses
```
GET /api/courses/top?limit=5

Response: (Same as carousel)
```

#### 3. Get All Courses
```
GET /api/courses

Response: (Array of all courses)
```

#### 4. Get Single Course Details
```
GET /api/courses/:id

Response:
{
  "success": true,
  "message": "Course details retrieved successfully",
  "data": {
    "id": 1,
    "title": "JavaScript Basics",
    "description": "Learn JS from scratch",
    "price": 299.99,
    "isFree": false,
    "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
    "rating": 4.5,
    "enroll_count": 150,
    "created_by": 1,
    "created_by_name": "Admin Teacher",
    "videos": [
      {
        "id": 1,
        "course_id": 1,
        "title": "Introduction to JS",
        "description": "Basic concepts",
        "video_url": "/uploads/videos/video-1.mp4",
        "duration": 300
      }
    ],
    "notes": [
      {
        "id": 1,
        "course_id": 1,
        "title": "Chapter 1 Notes",
        "file_url": "/uploads/notes/notes-1.pdf"
      }
    ]
  }
}
```

---

### Enrollment APIs (Student)

#### 1. Enroll in Course
```
POST /api/enroll/:courseId
Authorization: Bearer <token>
Content-Type: application/json

{
  "payment_status": true  // true for paid courses if payment done
}

Response:
{
  "success": true,
  "message": "Enrolled successfully",
  "data": {
    "enrollment_id": 1,
    "course_id": 1
  }
}
```

#### 2. Get My Enrolled Courses
```
GET /api/enroll/my-courses
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Student courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
      "rating": 4.5,
      "price": 299.99,
      "isFree": false,
      "completed": false,
      "enrolled_at": "2024-01-15T10:30:00Z",
      "total_videos": 5,
      "total_notes": 3
    }
  ]
}
```

#### 3. Mark Course Completed
```
PUT /api/enroll/:courseId/complete
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Course marked as completed"
}
```

#### 4. Get Enrollment Status
```
GET /api/enroll/:courseId/status
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "enrolled": true,
    "completed": false,
    "payment_status": true,
    "enrolled_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### Student APIs

#### Get Top Students (Leaderboard)
```
GET /api/students/top?limit=5

Response:
{
  "success": true,
  "message": "Top students retrieved successfully",
  "data": [
    {
      "id": 2,
      "name": "Alice Smith",
      "profile_image": "/uploads/profile/profile-2.jpg",
      "completed_courses_count": 15
    },
    {
      "id": 3,
      "name": "Bob Johnson",
      "profile_image": "/uploads/profile/profile-3.jpg",
      "completed_courses_count": 12
    }
  ]
}
```

---

### Course Management APIs (Admin Only)

#### 1. Create Course
```
POST /api/courses
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

Form Data:
- title: "Advanced Python"
- description: "Learn Python deeply"
- price: 499.99
- isFree: false
- thumbnail: <image_file>

Response:
{
  "success": true,
  "message": "Course created successfully",
  "data": {
    "id": 2,
    "title": "Advanced Python",
    "description": "Learn Python deeply",
    "price": 499.99,
    "isFree": false,
    "thumbnail": "/uploads/thumbnails/thumbnail-2.jpg",
    "created_by": 1
  }
}
```

#### 2. Update Course
```
PUT /api/courses/:id
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

Form Data:
- title: "Updated Title" (optional)
- description: "Updated Description" (optional)
- price: 599.99 (optional)
- isFree: false (optional)
- thumbnail: <new_image_file> (optional)

Response:
{
  "success": true,
  "message": "Course updated successfully",
  "data": { ... }
}
```

#### 3. Delete Course
```
DELETE /api/courses/:id
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Course deleted successfully"
}
```

#### 4. Get Enrolled Students
```
GET /api/courses/:id/students
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Enrolled students retrieved successfully",
  "data": [
    {
      "id": 2,
      "name": "Student Name",
      "email": "student@example.com",
      "profile_image": "/uploads/profile/profile-2.jpg",
      "enrolled_at": "2024-01-15T10:30:00Z",
      "completed": false
    }
  ]
}
```

---

### Video Management APIs (Admin Only)

#### 1. Upload Video
```
POST /api/videos/:courseId
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

Form Data:
- title: "Lesson 1 - Introduction"
- description: "Introduction to the course"
- video: <video_file>

Response:
{
  "success": true,
  "message": "Video uploaded successfully",
  "data": {
    "id": 1,
    "title": "Lesson 1 - Introduction",
    "description": "Introduction to the course",
    "video_url": "/uploads/videos/video-1.mp4"
  }
}
```

#### 2. Get Course Videos
```
GET /api/videos/:courseId

Response:
{
  "success": true,
  "message": "Videos retrieved successfully",
  "data": [
    {
      "id": 1,
      "course_id": 1,
      "title": "Lesson 1",
      "description": "Introduction",
      "video_url": "/uploads/videos/video-1.mp4",
      "duration": 300,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### 3. Update Video
```
PUT /api/videos/edit/:videoId
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "Updated Lesson 1",
  "description": "Updated description",
  "duration": 350
}

Response:
{
  "success": true,
  "message": "Video updated successfully"
}
```

#### 4. Delete Video
```
DELETE /api/videos/:videoId
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Video deleted successfully"
}
```

---

### Notes Management APIs (Admin Only)

#### 1. Upload Notes (PDF)
```
POST /api/notes/:courseId
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

Form Data:
- title: "Chapter 1 Notes"
- file: <pdf_file>

Response:
{
  "success": true,
  "message": "Notes uploaded successfully",
  "data": {
    "id": 1,
    "title": "Chapter 1 Notes",
    "file_url": "/uploads/notes/notes-1.pdf"
  }
}
```

#### 2. Get Course Notes
```
GET /api/notes/:courseId

Response:
{
  "success": true,
  "message": "Notes retrieved successfully",
  "data": [
    {
      "id": 1,
      "course_id": 1,
      "title": "Chapter 1 Notes",
      "file_url": "/uploads/notes/notes-1.pdf",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### 3. Update Notes
```
PUT /api/notes/edit/:notesId
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "Updated Chapter 1 Notes"
}

Response:
{
  "success": true,
  "message": "Notes updated successfully"
}
```

#### 4. Delete Notes
```
DELETE /api/notes/:notesId
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Notes deleted successfully"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (only in development)"
}
```

### Common Error Status Codes

- `400` - Bad Request / Validation Error
- `401` - Unauthorized (Missing or invalid token)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Security Features

✅ **JWT Authentication**: Secure token-based authentication
✅ **Bcrypt Password Hashing**: Passwords hashed with salt rounds of 10
✅ **Role-based Access Control**: Admin and Student roles
✅ **Input Validation**: All inputs validated using express-validator
✅ **File Upload Security**: File type and size restrictions
✅ **CORS**: Cross-Origin Resource Sharing enabled
✅ **HTTPS Ready**: Can be deployed with HTTPS

---

## File Upload Limits

- **Thumbnails**: 5MB (JPEG, PNG, GIF)
- **Videos**: 500MB (MP4, AVI, MOV, MKV, WebM, FLV, WMV)
- **PDF Notes**: 10MB (PDF only)
- **Profile Images**: 5MB (JPEG, PNG, GIF)

---

## Database Schema

### Users Table
```
id (PK) | name | email (UNIQUE) | password | role | profile_image | created_at | updated_at
```

### Courses Table
```
id (PK) | title | description | price | isFree | thumbnail | rating | enroll_count | created_by (FK) | created_at | updated_at
```

### Enrollments Table
```
id (PK) | user_id (FK) | course_id (FK) | payment_status | completed | enrolled_at | completed_at
```

### Videos Table
```
id (PK) | course_id (FK) | title | description | video_url | duration | created_at
```

### Notes Table
```
id (PK) | course_id (FK) | title | file_url | created_at
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| NODE_ENV | Environment mode | development |
| DB_HOST | MySQL host | localhost |
| DB_USER | MySQL user | root |
| DB_PASSWORD | MySQL password | (empty) |
| DB_NAME | Database name | coaching_app |
| DB_PORT | MySQL port | 3306 |
| JWT_SECRET | JWT secret key | (required) |
| JWT_EXPIRE | Token expiration | 7d |
| UPLOAD_PATH | Upload directory | ./uploads |
| MAX_FILE_SIZE | Max file size in bytes | 52428800 |
| BASE_URL | API base URL | http://localhost:5000 |

---

## Development Mode

Run the server in development mode with automatic restart on file changes:

```bash
npm run dev
```

This uses nodemon to watch for file changes and automatically restart the server.

---

## Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Update `JWT_SECRET` with a strong secret
- [ ] Configure MySQL with proper credentials
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure firewall and network settings
- [ ] Set up proper logging and monitoring
- [ ] Disable detailed error messages in production
- [ ] Set up automated backups for the database
- [ ] Configure rate limiting for production
- [ ] Test all API endpoints before deployment

---

## Troubleshooting

### Database Connection Error
- Ensure MySQL server is running
- Check database credentials in `.env`
- Verify database name exists

### File Upload Errors
- Ensure `uploads` directory exists
- Check file permissions
- Verify file size is within limits

### JWT Token Errors
- Ensure `JWT_SECRET` is set in `.env`
- Verify token format in Authorization header
- Check token expiration

### CORS Issues
- Verify CORS is properly configured
- Check frontend URL in allowed origins
- Test using Postman or curl

---

## License

This project is licensed under the MIT License.

---

## Support

For issues and questions, please open an issue in the repository.

---

**Happy Coding! 🚀**
