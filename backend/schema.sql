-- Optional: the backend creates these tables automatically on first start.
-- Run this file only if you prefer to create the schema yourself.
CREATE DATABASE IF NOT EXISTS resumeforge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE resumeforge;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resumes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  template VARCHAR(20) NOT NULL DEFAULT 'modern',
  full_name VARCHAR(120) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  location VARCHAR(120) NOT NULL DEFAULT '',
  linkedin VARCHAR(255) NOT NULL DEFAULT '',
  github VARCHAR(255) NOT NULL DEFAULT '',
  portfolio VARCHAR(255) NOT NULL DEFAULT '',
  summary TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_resumes_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS education (
  id INT AUTO_INCREMENT PRIMARY KEY,
  resume_id INT NOT NULL,
  institution VARCHAR(200) NOT NULL DEFAULT '',
  degree VARCHAR(150) NOT NULL DEFAULT '',
  field_of_study VARCHAR(150) NOT NULL DEFAULT '',
  start_date VARCHAR(30) NOT NULL DEFAULT '',
  end_date VARCHAR(30) NOT NULL DEFAULT '',
  grade VARCHAR(40) NOT NULL DEFAULT '',
  INDEX idx_education_resume (resume_id),
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS experience (
  id INT AUTO_INCREMENT PRIMARY KEY,
  resume_id INT NOT NULL,
  company VARCHAR(200) NOT NULL DEFAULT '',
  job_title VARCHAR(150) NOT NULL DEFAULT '',
  start_date VARCHAR(30) NOT NULL DEFAULT '',
  end_date VARCHAR(30) NOT NULL DEFAULT '',
  description TEXT,
  INDEX idx_experience_resume (resume_id),
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  resume_id INT NOT NULL,
  title VARCHAR(200) NOT NULL DEFAULT '',
  description TEXT,
  technologies VARCHAR(300) NOT NULL DEFAULT '',
  url VARCHAR(255) NOT NULL DEFAULT '',
  INDEX idx_projects_resume (resume_id),
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  resume_id INT NOT NULL,
  name VARCHAR(100) NOT NULL DEFAULT '',
  category VARCHAR(100) NOT NULL DEFAULT '',
  INDEX idx_skills_resume (resume_id),
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS certifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  resume_id INT NOT NULL,
  name VARCHAR(200) NOT NULL DEFAULT '',
  issuer VARCHAR(200) NOT NULL DEFAULT '',
  date VARCHAR(30) NOT NULL DEFAULT '',
  INDEX idx_certifications_resume (resume_id),
  FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);
