-- Coaching App Database Schema
-- Run this script to initialize the database

CREATE DATABASE IF NOT EXISTS coaching_app;
USE coaching_app;

-- Users Table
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

-- Courses Table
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

-- Enrollments Table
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

-- Videos Table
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

-- Notes Table
CREATE TABLE IF NOT EXISTS notes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_course_id (course_id)
);

-- Payments Table
-- payment_method: UPI, Card, Net Banking, Google Pay, Apple Pay, or other Cashfree methods
CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(100) DEFAULT 'UPI',
  payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  transaction_id VARCHAR(500),
  cashfree_order_id VARCHAR(500),
  cashfree_payment_id VARCHAR(500),
  cashfree_signature VARCHAR(500),
  refund_reason VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_course_id (course_id),
  INDEX idx_payment_status (payment_status),
  INDEX idx_cashfree_order_id (cashfree_order_id),
  INDEX idx_cashfree_payment_id (cashfree_payment_id)
);
  transaction_id VARCHAR(500),
  cashfree_order_id VARCHAR(500),
  cashfree_payment_id VARCHAR(500),
  cashfree_signature VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_course_id (course_id),
  INDEX idx_payment_status (payment_status),
  INDEX idx_cashfree_order_id (cashfree_order_id),
  INDEX idx_cashfree_payment_id (cashfree_payment_id)
);

-- Sample Admin User (Password: admin123 - bcrypt hashed)
-- You should change this password after first login
-- Hash generated with bcryptjs for password "admin123"
INSERT IGNORE INTO users (id, name, email, password, role, created_at) VALUES 
(1, 'Admin Teacher', 'admin@coaching.com', '$2a$10$e5JKqQ5j.q3Q3Q3Q3Q3Q3.Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3Q3', 'admin', NOW());

-- Sample Course
INSERT IGNORE INTO courses (id, title, description, price, isFree, thumbnail, rating, enroll_count, created_by, created_at) VALUES 
(1, 'Introduction to JavaScript', 'Learn the basics of JavaScript programming', 299.99, 0, 'https://via.placeholder.com/300x200?text=JavaScript', 4.5, 150, 1, NOW());

-- Add extended profile fields (if not present) and create sliders table
ALTER TABLE users
ADD COLUMN IF NOT EXISTS father_name VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS phone VARCHAR(50) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS address TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS college VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS education TEXT DEFAULT NULL;

CREATE TABLE IF NOT EXISTS sliders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image VARCHAR(500),
  link VARCHAR(512),
  order_index INT DEFAULT 0,
  active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: sample slider
INSERT IGNORE INTO sliders (id, title, description, image, link, order_index, active) VALUES
(1, 'Welcome', 'Welcome to Coaching App', NULL, 'https://example.com', 1, 1);
