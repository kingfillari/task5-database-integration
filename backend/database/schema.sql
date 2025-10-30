-- Sailket Systems - Task 5: Database Integration
-- MySQL Database Schema for User Management System

-- Create database
CREATE DATABASE IF NOT EXISTS sailket_users;
USE sailket_users;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    age INT NOT NULL CHECK (age >= 1 AND age <= 120),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for better performance
    INDEX idx_email (email),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data
INSERT INTO users (name, email, age) VALUES
('John Doe', 'john.doe@sailket.com', 28),
('Jane Smith', 'jane.smith@sailket.com', 32),
('Mike Johnson', 'mike.johnson@sailket.com', 25),
('Sarah Wilson', 'sarah.wilson@sailket.com', 29),
('David Brown', 'david.brown@sailket.com', 35),
('Emily Davis', 'emily.davis@sailket.com', 27);

-- Create a view for user statistics
CREATE VIEW user_stats AS
SELECT 
    COUNT(*) as total_users,
    AVG(age) as average_age,
    MIN(age) as min_age,
    MAX(age) as max_age,
    MIN(created_at) as first_join,
    MAX(created_at) as last_join
FROM users;

-- Display success message
SELECT '✅ Database sailket_users created successfully!' as message;
SELECT '✅ Users table created with sample data!' as message;
SELECT CONCAT('📊 Total users: ', COUNT(*)) as user_count FROM users;