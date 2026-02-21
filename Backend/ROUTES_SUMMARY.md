# API Routes Summary

Quick reference for all API endpoints.

## Authentication Routes

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| POST | `/api/auth/register` | No | Any | Register new user (admin/student) |
| POST | `/api/auth/login` | No | Any | Login with email & password |
| GET | `/api/auth/me` | Yes | Any | Get current user info |

---

## Course Routes (Student)

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| GET | `/api/courses/carousel` | No | Any | Get 5 featured courses |
| GET | `/api/courses/top` | No | Any | Get top courses by enrollment |
| GET | `/api/courses` | No | Any | Get all courses |
| GET | `/api/courses/:id` | No | Any | Get course details with videos & notes |

---

## Course Routes (Admin)

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| POST | `/api/courses` | Yes | Admin | Create new course |
| PUT | `/api/courses/:id` | Yes | Admin | Update course |
| DELETE | `/api/courses/:id` | Yes | Admin | Delete course |
| GET | `/api/courses/:id/students` | Yes | Admin | Get enrolled students |

---

## Enrollment Routes (Student)

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| POST | `/api/enroll/:courseId` | Yes | Student | Enroll in course |
| GET | `/api/enroll/my-courses` | Yes | Student | Get my enrolled courses |
| GET | `/api/enroll/:courseId/status` | Yes | Student | Check enrollment status |
| PUT | `/api/enroll/:courseId/complete` | Yes | Student | Mark course as completed |

---

## Video Routes (Admin)

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| POST | `/api/videos/:courseId` | Yes | Admin | Upload video |
| GET | `/api/videos/:courseId` | No | Any | Get course videos |
| PUT | `/api/videos/edit/:videoId` | Yes | Admin | Update video details |
| DELETE | `/api/videos/:videoId` | Yes | Admin | Delete video |

---

## Notes Routes (Admin)

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| POST | `/api/notes/:courseId` | Yes | Admin | Upload PDF notes |
| GET | `/api/notes/:courseId` | No | Any | Get course notes |
| PUT | `/api/notes/edit/:notesId` | Yes | Admin | Update note title |
| DELETE | `/api/notes/:notesId` | Yes | Admin | Delete notes |

---

## Student Routes

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| GET | `/api/students/top` | No | Any | Get top students (leaderboard) |

---

## Health Check

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| GET | `/api/health` | No | Any | Server health check |

---

## Request/Response Format

### Headers Required
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>  (for protected routes)
```

### File Upload Headers
```
Content-Type: multipart/form-data
Authorization: Bearer <JWT_TOKEN>
```

---

## Query Parameters

### Courses
```
GET /api/courses/top?limit=5
```

### Students
```
GET /api/students/top?limit=5
```

---

## Path Parameters

### Single Resource
```
GET /api/courses/:id          # courseModel id (numeric)
PUT /api/courses/:id          # courseModel id (numeric)
DELETE /api/courses/:id       # courseModel id (numeric)

GET /api/videos/:courseId     # courseModel id (numeric)
POST /api/videos/:courseId    # courseModel id (numeric)
PUT /api/videos/edit/:videoId # video id (numeric)
DELETE /api/videos/:videoId   # video id (numeric)

GET /api/notes/:courseId      # courseModel id (numeric)
POST /api/notes/:courseId     # courseModel id (numeric)
PUT /api/notes/edit/:notesId  # notes id (numeric)
DELETE /api/notes/:notesId    # notes id (numeric)

POST /api/enroll/:courseId           # courseModel id (numeric)
GET /api/enroll/:courseId/status     # courseModel id (numeric)
PUT /api/enroll/:courseId/complete   # courseModel id (numeric)
```

---

## Request Body Examples

### Register
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // or "admin"
}
```

### Login
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Course (Form Data)
```
title: string (required)
description: string (required)
price: number (required)
isFree: boolean (required)
thumbnail: file (optional, image)
```

### Update Course (Form Data)
```
title: string (optional)
description: string (optional)
price: number (optional)
isFree: boolean (optional)
thumbnail: file (optional, image)
```

### Upload Video (Form Data)
```
title: string (required)
description: string (optional)
video: file (required, video)
```

### Upload Notes (Form Data)
```
title: string (required)
file: file (required, PDF)
```

### Enroll Course (JSON)
```json
{
  "payment_status": true  // true if payment done, false if pending
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Descriptive message",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

---

## HTTP Status Codes

| Code | Response Type | Example |
|------|---------------|---------|
| 200 | OK | GET fetched successfully |
| 201 | Created | POST created resource |
| 400 | Bad Request | Validation error |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Database/server error |

---

## Authentication Flow

1. **Register**: `POST /api/auth/register` → Get JWT token
2. **Login**: `POST /api/auth/login` → Get JWT token
3. **Use Token**: Add `Authorization: Bearer <token>` header to protected routes
4. **Token Expiry**: Default 7 days, then re-login required

---

## Role-Based Access

### Public Routes (No Auth)
- GET /api/courses/*
- GET /api/videos/:courseId
- GET /api/notes/:courseId
- GET /api/students/top
- POST /api/auth/register
- POST /api/auth/login
- GET /api/health

### Student Routes (Auth + Student Role)
- POST /api/enroll/:courseId
- GET /api/enroll/my-courses
- GET /api/enroll/:courseId/status
- PUT /api/enroll/:courseId/complete

### Admin Routes (Auth + Admin Role)
- POST /api/courses
- PUT /api/courses/:id
- DELETE /api/courses/:id
- GET /api/courses/:id/students
- POST /api/videos/:courseId
- PUT /api/videos/edit/:videoId
- DELETE /api/videos/:videoId
- POST /api/notes/:courseId
- PUT /api/notes/edit/:notesId
- DELETE /api/notes/:notesId

### All Authenticated Users
- GET /api/auth/me

---

## Field Constraints

### User Registration
- `name`: 2+ characters
- `email`: Valid email format, unique
- `password`: 6+ characters
- `role`: 'admin' or 'student'

### Course Creation
- `title`: 3+ characters
- `description`: Any length
- `price`: >= 0
- `isFree`: boolean (true if free)
- `thumbnail`: Image only (5MB max)

### Video Upload
- `title`: Required
- `description`: Optional
- `video`: Required (500MB max)

### Notes Upload
- `title`: Required
- `file`: PDF only (10MB max)

---

## File Upload Limits

- **Thumbnails**: 5MB (jpg, jpeg, png, gif)
- **Videos**: 500MB (mp4, avi, mov, mkv, webm, flv, wmv)
- **PDF Notes**: 10MB (pdf only)
- **Profile**: 5MB (jpg, jpeg, png, gif)

---

## Sorting & Filtering

### Courses Sorted By
- Carousel: `ORDER BY enroll_count DESC, rating DESC` (Top 5)
- Top: `ORDER BY enroll_count DESC` (by limit)
- All: `ORDER BY created_at DESC`

### Students Sorted By
- Leaderboard: `ORDER BY completed_courses_count DESC`

---

## Common Query Patterns

### Get Featured Courses
```
GET /api/courses/carousel
```

### Get Popular Courses
```
GET /api/courses/top?limit=10
```

### Get Top Performers
```
GET /api/students/top?limit=10
```

### Check If Enrolled
```
GET /api/enroll/:courseId/status
Authorization: Bearer <token>
```

### List My Learning
```
GET /api/enroll/my-courses
Authorization: Bearer <token>
```

---

## Error Handling Guide

### 400 Bad Request
- Missing required fields
- Invalid field values
- Validation failed

**Action**: Check request body and field constraints

### 401 Unauthorized
- Missing JWT token
- Invalid/expired token
- Invalid credentials

**Action**: Login again or check Authorization header

### 403 Forbidden
- Insufficient role (not admin/student)
- Not authorized for resource

**Action**: Use appropriate role account

### 404 Not Found
- Resource doesn't exist
- Wrong URL/ID

**Action**: Verify resource ID and route

### 500 Server Error
- Database error
- Server error

**Action**: Check server logs, retry later

---

## Rate Limiting

No rate limiting configured by default. Configure as needed for production:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100  // limit each IP to 100 requests per windowMs
});

app.use(limiter);
```

---

## CORS Configuration

CORS is enabled for all origins. Configure as needed:

```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

**Last Updated**: January 2024
**API Version**: 1.0.0
