-- MySQL DDL Schema for ScriptIQ Exam Evaluator

-- User Table
CREATE TABLE IF NOT EXISTS User (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password VARCHAR(255),
  googleId VARCHAR(255) UNIQUE,
  role ENUM('STUDENT', 'TEACHER', 'ADMIN', 'INSTITUTION') DEFAULT 'STUDENT',
  avatar VARCHAR(255),
  status ENUM('ACTIVE', 'DISABLED') DEFAULT 'ACTIVE',
  lastLogin DATETIME NULL,
  sessionVersion INT NOT NULL DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_status (status),
  INDEX idx_user_last_login (lastLogin),
  INDEX idx_user_created_at (createdAt)
);

-- Evaluation Table
CREATE TABLE IF NOT EXISTS Evaluation (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  examType VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  grade VARCHAR(255),
  totalMarks INT,
  obtainedMarks DOUBLE,
  percentage DOUBLE,
  status ENUM('IN_PROGRESS', 'PROCESSING_OCR', 'EVALUATING', 'COMPLETED', 'FAILED') DEFAULT 'IN_PROGRESS',
  originalFileName VARCHAR(255),
  fileUrl VARCHAR(255),
  fileType VARCHAR(255),
  ocrText TEXT,
  aiResponse JSON,
  marksBreakdown JSON,
  aiFeedback TEXT,
  strengths JSON, -- Stored as JSON array since MySQL doesn't support string[]
  weaknesses JSON, -- Stored as JSON array
  recommendations JSON, -- Stored as JSON array
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE,
  INDEX (userId),
  INDEX (status),
  INDEX (createdAt)
);

-- SubjectMarks Table
CREATE TABLE IF NOT EXISTS SubjectMarks (
  id VARCHAR(255) PRIMARY KEY,
  evaluationId VARCHAR(255) NOT NULL,
  subjectName VARCHAR(255) NOT NULL,
  obtainedMarks DOUBLE NOT NULL,
  totalMarks DOUBLE NOT NULL,
  percentage DOUBLE NOT NULL,
  correctAnswers INT,
  totalQuestions INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluationId) REFERENCES Evaluation(id) ON DELETE CASCADE,
  UNIQUE KEY unique_eval_subject (evaluationId, subjectName)
);

-- SavedReport Table
CREATE TABLE IF NOT EXISTS SavedReport (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  evaluationId VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE,
  FOREIGN KEY (evaluationId) REFERENCES Evaluation(id) ON DELETE CASCADE
);

-- Feedback Table
CREATE TABLE IF NOT EXISTS Feedback (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  evaluationId VARCHAR(255),
  rating INT NOT NULL,
  comment TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE,
  FOREIGN KEY (evaluationId) REFERENCES Evaluation(id) ON DELETE SET NULL
);

-- Subscription Table
CREATE TABLE IF NOT EXISTS Subscription (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) UNIQUE NOT NULL,
  plan ENUM('FREE', 'PRO', 'PREMIUM', 'INSTITUTION') DEFAULT 'FREE',
  credits INT DEFAULT 10,
  usedCredits INT DEFAULT 0,
  validUntil DATETIME,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- SystemSetting Table
CREATE TABLE IF NOT EXISTS SystemSetting (
  `key` VARCHAR(191) PRIMARY KEY,
  `value` TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- AdminAuditLog Table
CREATE TABLE IF NOT EXISTS AdminAuditLog (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  action VARCHAR(100) NOT NULL,
  details TEXT,
  ipAddress VARCHAR(45),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_admin_audit_action (action),
  INDEX idx_admin_audit_created_at (createdAt)
);

-- AdminLoginAttempt Table
CREATE TABLE IF NOT EXISTS AdminLoginAttempt (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ipAddress VARCHAR(45) NOT NULL,
  attemptedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_admin_login_attempt_ip_time (ipAddress, attemptedAt)
);
