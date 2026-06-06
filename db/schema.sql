-- =============================================
-- TireCheck DB Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS tirecheck
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE tirecheck;

-- ─────────────────────────────
-- 유저 테이블
-- ─────────────────────────────
CREATE TABLE users (
  id         INT          NOT NULL AUTO_INCREMENT,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,           -- bcrypt 해시
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- ─────────────────────────────
-- 분석 이력 테이블
-- ─────────────────────────────
CREATE TABLE analysis_logs (
  id          INT            NOT NULL AUTO_INCREMENT,
  user_id     INT            NOT NULL,
  score       DECIMAL(5, 4)  NOT NULL,         -- 0.0000 ~ 1.0000
  status      ENUM('normal', 'warning', 'bad') NOT NULL,
  image_name  VARCHAR(255)   NULL,             -- 업로드한 파일명 (선택)
  created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_analysis_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
);

-- ─────────────────────────────
-- 인덱스 (조회 성능)
-- ─────────────────────────────
CREATE INDEX idx_analysis_user_id ON analysis_logs (user_id);
CREATE INDEX idx_analysis_created ON analysis_logs (created_at);
