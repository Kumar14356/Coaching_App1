-- Add extended profile fields to users and create sliders table

ALTER TABLE users
ADD COLUMN father_name VARCHAR(255) DEFAULT NULL,
ADD COLUMN phone VARCHAR(50) DEFAULT NULL,
ADD COLUMN address TEXT DEFAULT NULL,
ADD COLUMN college VARCHAR(255) DEFAULT NULL,
ADD COLUMN education TEXT DEFAULT NULL;

-- Create sliders table
CREATE TABLE IF NOT EXISTS sliders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image VARCHAR(255),
  link VARCHAR(512),
  order_index INT DEFAULT 0,
  active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
