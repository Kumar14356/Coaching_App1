# API Response Examples

This document contains example JSON responses for all API endpoints.

## Table of Contents
1. [Authentication](#authentication)
2. [Courses - Student View](#courses---student-view)
3. [Courses - Admin View](#courses---admin-view)
4. [Enrollments](#enrollments)
5. [Students/Leaderboard](#studentsleaderboard)
6. [Videos](#videos)
7. [Notes](#notes)
8. [Error Responses](#error-responses)

---

## Authentication

### Register Response (201)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6InN0dWRlbnQiLCJpYXQiOjE2NDM1MzAwMDB9.abc123xyz"
  }
}
```

### Login Response (200)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "profile_image": null,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6InN0dWRlbnQiLCJpYXQiOjE2NDM1MzAwMDB9.abc123xyz"
  }
}
```

### Get Current User Response (200)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "profile_image": null,
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## Courses - Student View

### Get Carousel Courses Response (200)
```json
{
  "success": true,
  "message": "Carousel courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "description": "Learn JavaScript from scratch",
      "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
      "rating": 4.5,
      "enroll_count": 150,
      "price": 299.99,
      "isFree": false
    },
    {
      "id": 2,
      "title": "React Mastery",
      "description": "Advanced React concepts",
      "thumbnail": "/uploads/thumbnails/thumbnail-2.jpg",
      "rating": 4.8,
      "enroll_count": 200,
      "price": 399.99,
      "isFree": false
    },
    {
      "id": 3,
      "title": "Free Python Course",
      "description": "Complete Python guide",
      "thumbnail": "/uploads/thumbnails/thumbnail-3.jpg",
      "rating": 4.6,
      "enroll_count": 300,
      "price": 0,
      "isFree": true
    }
  ]
}
```

### Get Top Courses Response (200)
```json
{
  "success": true,
  "message": "Top courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
      "rating": 4.5,
      "price": 299.99,
      "isFree": false,
      "enroll_count": 150
    },
    {
      "id": 2,
      "title": "React Mastery",
      "thumbnail": "/uploads/thumbnails/thumbnail-2.jpg",
      "rating": 4.8,
      "price": 399.99,
      "isFree": false,
      "enroll_count": 200
    }
  ]
}
```

### Get All Courses Response (200)
```json
{
  "success": true,
  "message": "All courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "description": "Learn JavaScript from scratch",
      "price": 299.99,
      "isFree": false,
      "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
      "rating": 4.5,
      "enroll_count": 150,
      "created_at": "2024-01-10T08:00:00.000Z"
    },
    {
      "id": 2,
      "title": "React Mastery",
      "description": "Advanced React concepts",
      "price": 399.99,
      "isFree": false,
      "thumbnail": "/uploads/thumbnails/thumbnail-2.jpg",
      "rating": 4.8,
      "enroll_count": 200,
      "created_at": "2024-01-12T09:15:00.000Z"
    }
  ]
}
```

### Get Course Details Response (200)
```json
{
  "success": true,
  "message": "Course details retrieved successfully",
  "data": {
    "id": 1,
    "title": "JavaScript Basics",
    "description": "Learn JavaScript from scratch",
    "price": 299.99,
    "isFree": false,
    "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
    "rating": 4.5,
    "enroll_count": 150,
    "created_by": 1,
    "created_by_name": "Admin Teacher",
    "created_at": "2024-01-10T08:00:00.000Z",
    "updated_at": "2024-01-10T08:00:00.000Z",
    "videos": [
      {
        "id": 1,
        "title": "Introduction to JavaScript",
        "description": "Basic concepts of JavaScript",
        "video_url": "/uploads/videos/video-1.mp4",
        "duration": 300,
        "created_at": "2024-01-10T08:30:00.000Z"
      },
      {
        "id": 2,
        "title": "Variables and Data Types",
        "description": "Understanding variables",
        "video_url": "/uploads/videos/video-2.mp4",
        "duration": 450,
        "created_at": "2024-01-10T09:00:00.000Z"
      }
    ],
    "notes": [
      {
        "id": 1,
        "title": "Chapter 1 - Complete Notes",
        "file_url": "/uploads/notes/notes-1.pdf"
      },
      {
        "id": 2,
        "title": "Chapter 2 - Advanced Concepts",
        "file_url": "/uploads/notes/notes-2.pdf"
      }
    ]
  }
}
```

---

## Courses - Admin View

### Create Course Response (201)
```json
{
  "success": true,
  "message": "Course created successfully",
  "data": {
    "id": 4,
    "title": "Node.js Backend Development",
    "description": "Build scalable backend applications with Node.js",
    "price": 549.99,
    "isFree": false,
    "thumbnail": "/uploads/thumbnails/thumbnail-1704105205647.jpg",
    "created_by": 1
  }
}
```

### Update Course Response (200)
```json
{
  "success": true,
  "message": "Course updated successfully",
  "data": {
    "id": 1,
    "title": "Advanced JavaScript Mastery",
    "description": "Master advanced JavaScript concepts and patterns",
    "price": 399.99,
    "isFree": false,
    "thumbnail": "/uploads/thumbnails/thumbnail-1704105300123.jpg"
  }
}
```

### Delete Course Response (200)
```json
{
  "success": true,
  "message": "Course deleted successfully"
}
```

### Get Enrolled Students Response (200)
```json
{
  "success": true,
  "message": "Enrolled students retrieved successfully",
  "data": [
    {
      "id": 2,
      "name": "Alice Smith",
      "email": "alice@example.com",
      "profile_image": "/uploads/profile/profile-2.jpg",
      "enrolled_at": "2024-01-15T10:30:00.000Z",
      "completed": false
    },
    {
      "id": 3,
      "name": "Bob Johnson",
      "email": "bob@example.com",
      "profile_image": "/uploads/profile/profile-3.jpg",
      "enrolled_at": "2024-01-14T14:20:00.000Z",
      "completed": true
    },
    {
      "id": 4,
      "name": "Carol Williams",
      "email": "carol@example.com",
      "profile_image": null,
      "enrolled_at": "2024-01-13T09:45:00.000Z",
      "completed": false
    }
  ]
}
```

---

## Enrollments

### Enroll in Course Response (201)
```json
{
  "success": true,
  "message": "Enrolled successfully",
  "data": {
    "enrollment_id": 5,
    "course_id": 2
  }
}
```

### Get My Enrolled Courses Response (200)
```json
{
  "success": true,
  "message": "Student courses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "description": "Learn JavaScript from scratch",
      "thumbnail": "/uploads/thumbnails/thumbnail-1.jpg",
      "rating": 4.5,
      "price": 299.99,
      "isFree": false,
      "completed": false,
      "enrolled_at": "2024-01-15T10:30:00.000Z",
      "total_videos": 5,
      "total_notes": 3
    },
    {
      "id": 3,
      "title": "React Mastery",
      "description": "Learn React deeply",
      "thumbnail": "/uploads/thumbnails/thumbnail-3.jpg",
      "rating": 4.8,
      "price": 499.99,
      "isFree": false,
      "completed": true,
      "enrolled_at": "2024-01-10T15:20:00.000Z",
      "total_videos": 8,
      "total_notes": 5
    }
  ]
}
```

### Get Enrollment Status Response (200)
```json
{
  "success": true,
  "data": {
    "enrolled": true,
    "completed": false,
    "payment_status": true,
    "enrolled_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Not Enrolled Response (200)
```json
{
  "success": true,
  "data": {
    "enrolled": false
  }
}
```

### Mark Course Completed Response (200)
```json
{
  "success": true,
  "message": "Course marked as completed"
}
```

---

## Students/Leaderboard

### Get Top Students Response (200)
```json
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
      "id": 5,
      "name": "Bob Johnson",
      "profile_image": "/uploads/profile/profile-5.jpg",
      "completed_courses_count": 12
    },
    {
      "id": 3,
      "name": "Carol Williams",
      "profile_image": null,
      "completed_courses_count": 10
    },
    {
      "id": 6,
      "name": "David Brown",
      "profile_image": "/uploads/profile/profile-6.jpg",
      "completed_courses_count": 8
    },
    {
      "id": 4,
      "name": "Eve Davis",
      "profile_image": "/uploads/profile/profile-4.jpg",
      "completed_courses_count": 7
    }
  ]
}
```

---

## Videos

### Upload Video Response (201)
```json
{
  "success": true,
  "message": "Video uploaded successfully",
  "data": {
    "id": 3,
    "title": "Advanced Functions",
    "description": "Learn about closures and callbacks",
    "video_url": "/uploads/videos/video-1704105450789.mp4"
  }
}
```

### Get Course Videos Response (200)
```json
{
  "success": true,
  "message": "Videos retrieved successfully",
  "data": [
    {
      "id": 1,
      "course_id": 1,
      "title": "Introduction to JavaScript",
      "description": "Basic concepts",
      "video_url": "/uploads/videos/video-1.mp4",
      "duration": 300,
      "created_at": "2024-01-10T08:30:00.000Z"
    },
    {
      "id": 2,
      "course_id": 1,
      "title": "Variables and Data Types",
      "description": "Understanding variables",
      "video_url": "/uploads/videos/video-2.mp4",
      "duration": 450,
      "created_at": "2024-01-10T09:00:00.000Z"
    }
  ]
}
```

### Update Video Response (200)
```json
{
  "success": true,
  "message": "Video updated successfully"
}
```

### Delete Video Response (200)
```json
{
  "success": true,
  "message": "Video deleted successfully"
}
```

---

## Notes

### Upload Notes Response (201)
```json
{
  "success": true,
  "message": "Notes uploaded successfully",
  "data": {
    "id": 3,
    "title": "Chapter 3 - Objects and Arrays",
    "file_url": "/uploads/notes/notes-1704105550234.pdf"
  }
}
```

### Get Course Notes Response (200)
```json
{
  "success": true,
  "message": "Notes retrieved successfully",
  "data": [
    {
      "id": 1,
      "course_id": 1,
      "title": "Chapter 1 - Complete Notes",
      "file_url": "/uploads/notes/notes-1.pdf",
      "created_at": "2024-01-10T08:30:00.000Z"
    },
    {
      "id": 2,
      "course_id": 1,
      "title": "Chapter 2 - Advanced Concepts",
      "file_url": "/uploads/notes/notes-2.pdf",
      "created_at": "2024-01-10T09:30:00.000Z"
    }
  ]
}
```

### Update Notes Response (200)
```json
{
  "success": true,
  "message": "Notes updated successfully"
}
```

### Delete Notes Response (200)
```json
{
  "success": true,
  "message": "Notes deleted successfully"
}
```

---

## Error Responses

### Bad Request - Missing Fields (400)
```json
{
  "success": false,
  "message": "Validation errors",
  "errors": [
    {
      "value": "",
      "msg": "Name is required",
      "param": "name",
      "location": "body"
    },
    {
      "value": "",
      "msg": "Valid email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Unauthorized - No Token (401)
```json
{
  "success": false,
  "message": "No token provided. Access denied."
}
```

### Unauthorized - Invalid Token (401)
```json
{
  "success": false,
  "message": "Invalid or expired token.",
  "error": "jwt malformed"
}
```

### Forbidden - Not Admin (403)
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

### Forbidden - Not Student (403)
```json
{
  "success": false,
  "message": "Access denied. Student privileges required."
}
```

### Not Found - Course (404)
```json
{
  "success": false,
  "message": "Course not found"
}
```

### Not Found - User (404)
```json
{
  "success": false,
  "message": "User not found"
}
```

### Conflict - Duplicate Email (400)
```json
{
  "success": false,
  "message": "Email already registered"
}
```

### Conflict - Already Enrolled (400)
```json
{
  "success": false,
  "message": "Already enrolled in this course"
}
```

### Bad Request - Payment Required (400)
```json
{
  "success": false,
  "message": "Payment is required for this course"
}
```

### Bad Request - Invalid Credentials (401)
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Server error",
  "error": "Database connection failed"
}
```

### Not Found - Route (404)
```json
{
  "success": false,
  "message": "Route not found"
}
```

---

## Health Check Response (200)
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Response Status Codes Summary

| Code | Meaning | Common Reasons |
|------|---------|-----------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Validation error, missing fields |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Database/server error |

---

**Note:** All timestamp are in ISO 8601 format (UTC). File URLs are relative paths that should be prefixed with `BASE_URL` from environment variables.
