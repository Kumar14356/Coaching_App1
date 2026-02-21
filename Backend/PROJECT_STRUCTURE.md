# Project Structure Documentation

Complete overview of the Coaching App Backend project structure.

## Directory Tree

```
Backend/
│
├── config/                          # Configuration files
│   ├── database.js                 # MySQL connection pool
│   └── multer.js                   # File upload configuration
│
├── controllers/                     # Business logic layer
│   ├── AuthController.js            # Authentication (register, login)
│   ├── CourseController.js          # Course CRUD & management
│   ├── EnrollmentController.js      # Enrollment logic
│   ├── VideoController.js           # Video upload & management
│   ├── NotesController.js           # Notes upload & management
│   └── StudentController.js         # Student leaderboard
│
├── middleware/                      # Express middleware
│   ├── auth.js                      # JWT verification & role-based access
│   └── validation.js                # Input validation using express-validator
│
├── models/                          # Database operations (Data Access Layer)
│   ├── UserModel.js                 # User CRUD operations
│   ├── CourseModel.js               # Course CRUD operations
│   ├── EnrollmentModel.js           # Enrollment CRUD operations
│   ├── VideoModel.js                # Video CRUD operations
│   └── NotesModel.js                # Notes CRUD operations
│
├── routes/                          # API endpoints definition
│   ├── auth.js                      # /api/auth/* routes
│   ├── courses.js                   # /api/courses/* routes
│   ├── enrollments.js               # /api/enroll/* routes
│   ├── videos.js                    # /api/videos/* routes
│   ├── notes.js                     # /api/notes/* routes
│   └── students.js                  # /api/students/* routes
│
├── uploads/                         # File storage directory
│   ├── thumbnails/                  # Course thumbnail images
│   ├── videos/                      # Course video files
│   ├── notes/                       # PDF notes
│   └── profile/                     # User profile images
│
├── server.js                        # Main entry point / Express app setup
├── package.json                     # Node.js dependencies & scripts
├── package-lock.json                # Locked dependency versions
├── .env.example                     # Environment variables template
├── .env                             # Environment variables (not in git)
├── .gitignore                       # Git ignore rules
│
├── database.sql                     # Database schema & initial data
├── README.md                        # Full project documentation
├── SETUP_GUIDE.md                   # Step-by-step setup instructions
├── ROUTES_SUMMARY.md                # Quick reference for all routes
├── API_RESPONSES.md                 # Example API responses
├── PROJECT_STRUCTURE.md             # This file
│
└── Postman_Collection.json          # Postman API test collection
```

---

## File Descriptions

### Core Application Files

#### `server.js`
Main entry point of the application. Sets up Express server, middleware, routes, and error handling.
- **Middleware Setup**: CORS, JSON parsing, file serving
- **Route Registration**: All API routes mounted here
- **Error Handling**: 404 and 500 error handlers
- **Server Initialization**: Port listener

#### `package.json`
NPM package configuration with all dependencies and scripts.
- **Dependencies**: express, mysql2, jwt, bcryptjs, multer, etc.
- **Scripts**: 
  - `npm start` → Production mode
  - `npm run dev` → Development mode with nodemon

---

### Configuration Files (`/config`)

#### `database.js`
MySQL connection pool configuration.
- **Connection Pool**: Manages database connections
- **Environment Variables**: Uses DB_* from .env
- **Exports**: Pool object used throughout app

**Usage:**
```javascript
const pool = require('../config/database');
const connection = await pool.getConnection();
```

#### `multer.js`
File upload configuration for different file types.
- **Thumbnail Upload**: 5MB image files
- **Video Upload**: 500MB video files
- **Notes Upload**: 10MB PDF files
- **Profile Upload**: 5MB image files
- **Directory Creation**: Auto-creates upload directories

**Usage:**
```javascript
const { uploadVideo } = require('../config/multer');
router.post('/upload', uploadVideo.single('video'), handler);
```

---

### Middleware Files (`/middleware`)

#### `auth.js`
Authentication and authorization middleware.

**Functions:**
- `verifyToken`: Validates JWT token in headers
- `isAdmin`: Checks if user has admin role
- `isStudent`: Checks if user has student role

**Usage:**
```javascript
router.get('/route', verifyToken, isAdmin, controller);
```

#### `validation.js`
Input validation using express-validator.

**Validators:**
- `validateRegister`: Register form validation
- `validateLogin`: Login form validation
- `validateCreateCourse`: Course creation validation
- `validateUpdateCourse`: Course update validation
- `validateUploadVideo`: Video upload validation
- `validateUploadNotes`: Notes upload validation
- `validateEnroll`: Enrollment validation
- `handleValidationErrors`: Middleware to handle errors

**Usage:**
```javascript
router.post('/route', validateRegister, handleValidationErrors, controller);
```

---

### Database Models (`/models`)

#### `UserModel.js`
User database operations.

**Methods:**
- `create()`: Create new user
- `getByEmail()`: Fetch user by email
- `getById()`: Fetch user by ID
- `getTopStudents()`: Get leaderboard
- `updateProfile()`: Update user info
- `emailExists()`: Check email existence

#### `CourseModel.js`
Course database operations.

**Methods:**
- `create()`: Create new course
- `getById()`: Get course with videos & notes
- `getAll()`: Get all courses
- `getCarouselCourses()`: Get featured courses
- `getTopCourses()`: Get popular courses
- `update()`: Update course
- `delete()`: Delete course
- `increaseEnrollCount()`: Increment enrollments
- `getEnrolledStudents()`: Get course students

#### `EnrollmentModel.js`
Enrollment database operations.

**Methods:**
- `create()`: Create enrollment
- `isEnrolled()`: Check if enrolled
- `getStudentCourses()`: Get student's courses
- `markCompleted()`: Mark course complete
- `getCompletedCoursesCount()`: Count completed courses

#### `VideoModel.js`
Video database operations.

**Methods:**
- `create()`: Upload video
- `getVideoByCourse()`: Get course videos
- `getById()`: Get video details
- `update()`: Update video
- `delete()`: Delete video
- `getVideoCount()`: Count videos

#### `NotesModel.js`
Notes database operations.

**Methods:**
- `create()`: Upload notes
- `getNotesByCourse()`: Get course notes
- `getById()`: Get notes details
- `update()`: Update notes
- `delete()`: Delete notes
- `getNotesCount()`: Count notes

---

### Controllers (`/controllers`)

#### `AuthController.js`
Authentication logic.

**Methods:**
- `register()`: Handle user registration
- `login()`: Handle user login
- `getCurrentUser()`: Fetch current user info

**Logic:**
- Password hashing with bcryptjs
- JWT token generation
- Validation and error handling

#### `CourseController.js`
Course operations logic.

**Methods:**
- `getCarouselCourses()`: Fetch featured courses
- `getTopCourses()`: Fetch popular courses
- `getAllCourses()`: Fetch all courses
- `getCourseDetails()`: Fetch with videos & notes
- `createCourse()`: Create new course (admin)
- `updateCourse()`: Update course (admin)
- `deleteCourse()`: Delete course (admin)
- `getEnrolledStudents()`: Get students (admin)

#### `EnrollmentController.js`
Enrollment operations logic.

**Methods:**
- `enrollCourse()`: Enroll student
- `getStudentCourses()`: Get student's courses
- `markCourseCompleted()`: Mark as complete
- `getEnrollmentStatus()`: Check enrollment

#### `VideoController.js`
Video operations logic.

**Methods:**
- `uploadVideo()`: Upload video file
- `getCourseVideos()`: Get videos
- `updateVideo()`: Update video details
- `deleteVideo()`: Delete video

#### `NotesController.js`
Notes operations logic.

**Methods:**
- `uploadNotes()`: Upload PDF notes
- `getCourseNotes()`: Get notes
- `updateNotes()`: Update notes
- `deleteNotes()`: Delete notes

#### `StudentController.js`
Student operations logic.

**Methods:**
- `getTopStudents()`: Get leaderboard

---

### Routes (`/routes`)

#### `auth.js`
Authentication endpoints.
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

#### `courses.js`
Course endpoints.
- `GET /api/courses/carousel`
- `GET /api/courses/top`
- `GET /api/courses`
- `GET /api/courses/:id`
- `POST /api/courses` (admin)
- `PUT /api/courses/:id` (admin)
- `DELETE /api/courses/:id` (admin)
- `GET /api/courses/:id/students` (admin)

#### `enrollments.js`
Enrollment endpoints.
- `POST /api/enroll/:courseId`
- `GET /api/enroll/my-courses`
- `GET /api/enroll/:courseId/status`
- `PUT /api/enroll/:courseId/complete`

#### `videos.js`
Video endpoints.
- `POST /api/videos/:courseId` (admin)
- `GET /api/videos/:courseId`
- `PUT /api/videos/edit/:videoId` (admin)
- `DELETE /api/videos/:videoId` (admin)

#### `notes.js`
Notes endpoints.
- `POST /api/notes/:courseId` (admin)
- `GET /api/notes/:courseId`
- `PUT /api/notes/edit/:notesId` (admin)
- `DELETE /api/notes/:notesId` (admin)

#### `students.js`
Student endpoints.
- `GET /api/students/top`

---

### Upload Directories (`/uploads`)

```
uploads/
├── thumbnails/     # Course thumbnail images
├── videos/        # Course video files  
├── notes/         # PDF course notes
└── profile/       # User profile pictures
```

**Permissions:** Should have read/write access
**Size:** Will grow with user uploads
**Cleanup:** Should be managed periodically

---

### Documentation Files

#### `README.md`
Complete API documentation including:
- Installation steps
- API endpoints with examples
- Error handling
- Security features
- Database schema
- Deployment checklist

#### `SETUP_GUIDE.md`
Step-by-step setup instructions including:
- Prerequisites
- Installation
- Database setup
- Environment configuration
- Testing with Postman
- Troubleshooting

#### `ROUTES_SUMMARY.md`
Quick reference for:
- All API routes
- Request/response formats
- Status codes
- Field constraints
- Error handling

#### `API_RESPONSES.md`
Example responses for:
- All endpoints
- Success cases
- Error cases
- Status codes explanation

---

### Environment Files

#### `.env.example`
Template for environment variables. Copy to `.env` and configure.

**Variables:**
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=coaching_app
JWT_SECRET=secret_key
JWT_EXPIRE=7d
```

#### `.env` (Not in Git)
Actual environment variables. Never commit to Git.

#### `.gitignore`
Git ignore rules:
- `node_modules/` - Dependencies
- `.env` - Secrets
- `uploads/` - User files
- `.DS_Store` - OS files
- `*.log` - Logs

---

### Database

#### `database.sql`
SQL schema file with:
- Table creation scripts
- Indexes for performance
- Foreign key relationships
- Sample initial data

**Tables:**
- `users` - User accounts
- `courses` - Course details
- `enrollments` - Student enrollments
- `videos` - Course videos
- `notes` - Course notes

---

## Data Flow

### Registration Flow
1. **Frontend** → POST /api/auth/register
2. **Route** → Validation → AuthController
3. **Controller** → Hash password → UserModel
4. **Model** → Insert to database
5. **Response** → JWT token sent back

### Enrollment Flow
1. **Student** → POST /api/enroll/:courseId
2. **Route** → Auth check → EnrollmentController
3. **Controller** → Check if enrolled, Create enrollment, Increase count
4. **Models** → EnrollmentModel, CourseModel queries
5. **Database** → Update enrollments & courses tables

### File Upload Flow
1. **Admin** → POST /api/videos/:courseId (multipart/form-data)
2. **Multer** → Validate file type & size, Save to uploads/videos/
3. **Route** → VideoController
4. **Controller** → Save file path to database
5. **Model** → VideoModel.create()
6. **Database** → INSERT into videos table

---

## Key Design Patterns Used

### 1. MVC Architecture
- **Models**: Database operations
- **Views**: JSON responses
- **Controllers**: Business logic

### 2. Middleware Pattern
- Authentication middleware
- Validation middleware
- Error handling middleware

### 3. Repository Pattern
- Models act as repositories
- Encapsulate database queries
- Easy to swap database

### 4. Async/Await
- All database calls are async
- Promise-based queries
- Better error handling

### 5. Connection Pooling
- MySQL connection pool
- Efficient resource usage
- Better performance

---

## Technology Stack

### Backend
- **Runtime**: Node.js v14+
- **Framework**: Express.js 4.x
- **Database**: MySQL 5.7+
- **ORM**: Custom (Model layer)

### Security
- **Authentication**: JWT
- **Password Hash**: Bcryptjs
- **Validation**: Express-validator
- **CORS**: Enabled

### File Upload
- **Library**: Multer
- **Storage**: Local filesystem
- **Limits**: 5MB-500MB per file type

### Development
- **Auto-reload**: Nodemon
- **Env Variables**: Dotenv
- **Promise Library**: Native (mysql2/promise)

---

## Database Relationships

```
┌─────────────┐
│   users     │ (id PK)
└──────┬──────┘
       │
       ├─→ courses (created_by FK)
       │
       └─→ enrollments (user_id FK)


┌─────────────┐
│   courses   │ (id PK)
└──────┬──────┘
       │
       ├─→ enrollments (course_id FK)
       ├─→ videos (course_id FK)
       └─→ notes (course_id FK)


┌──────────────┐
│ enrollments  │ (user_id FK, course_id FK)
└──────┬───────┘
       │
       └─→ Tracks student progress
```

---

## Performance Optimizations

1. **Indexes**: Added on frequently queried columns
2. **Connection Pool**: Reuse database connections
3. **Select Only Needed**: Don't SELECT * everywhere
4. **Pagination**: Can be added for large datasets
5. **Caching**: Can be added for frequently accessed data

---

## Security Implementations

1. **JWT Authorization**: Secure token-based auth
2. **Role-Based Access**: Admin & Student roles
3. **Password Hashing**: Bcryptjs with salt
4. **Input Validation**: All inputs validated
5. **File Upload Validation**: Type & size checks
6. **CORS**: Configurable origin
7. **SQL Injection Prevention**: Parameterized queries

---

## Future Enhancements

- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] User profile updates
- [ ] Course ratings & reviews
- [ ] Discussion forums
- [ ] Live streaming support
- [ ] Quiz system
- [ ] Certificate generation
- [ ] Analytics dashboard
- [ ] Mobile app API

---

## Version Control

**.gitignore** excludes:
- `/node_modules/` - Dependencies
- `.env` - Secrets
- `/uploads/` - User files
- `*.log` - Logs
- `.DS_Store` - OS files

**Always commit:**
- Source code
- Documentation
- Configuration templates (.env.example)
- Database schema (database.sql)
- Postman collection

---

**Last Updated**: January 2024
**Project Status**: Production Ready
