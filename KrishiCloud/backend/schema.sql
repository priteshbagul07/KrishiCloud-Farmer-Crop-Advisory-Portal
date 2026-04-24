-- Name: Pritesh Bagul (123B1D038)
-- KrishiCloud Database Schema
-- Run on AWS RDS MySQL:
--   mysql -h YOUR_RDS_ENDPOINT -u admin -p < schema.sql

CREATE DATABASE IF NOT EXISTS krishicloud;
USE krishicloud;

-- ── Users (farmers, experts, admin) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  phone         VARCHAR(15)   NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('farmer','expert','admin') NOT NULL DEFAULT 'farmer',
  language      VARCHAR(10)   NOT NULL DEFAULT 'en',
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ── Crop Issues (posted by farmers) ──────────────────────────────────
CREATE TABLE IF NOT EXISTS crop_issues (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id   INT          NOT NULL,
  title       VARCHAR(200) NOT NULL,
  description TEXT         NOT NULL,
  crop_type   VARCHAR(100) NOT NULL,
  photo_url   VARCHAR(500) DEFAULT NULL,   -- S3 object key (not full URL)
  language    VARCHAR(10)  NOT NULL DEFAULT 'en',
  status      ENUM('open','resolved') NOT NULL DEFAULT 'open',
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Advisory Replies (posted by experts) ─────────────────────────────
CREATE TABLE IF NOT EXISTS advisory_replies (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  issue_id        INT  NOT NULL,
  expert_id       INT  NOT NULL,
  reply_text      TEXT NOT NULL,
  translated_text TEXT DEFAULT NULL,       -- AWS Translate output
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (issue_id)  REFERENCES crop_issues(id) ON DELETE CASCADE,
  FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Notification Log (SNS SMS sent via AWS SNS) ───────────────────────
CREATE TABLE IF NOT EXISTS notifications_log (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  user_id   INT          NOT NULL,
  message   TEXT         NOT NULL,
  channel   ENUM('sms','email') NOT NULL DEFAULT 'sms',
  status    VARCHAR(50)  DEFAULT 'sent',
  sent_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Default Admin Seed ─────────────────────────────────────────────────
-- password: password (bcrypt hash)
INSERT IGNORE INTO users (name, email, phone, password_hash, role, language)
VALUES (
  'Admin',
  'admin@krishicloud.com',
  '9999999999',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin',
  'en'
);

SELECT 'KrishiCloud schema applied successfully.' AS status;
