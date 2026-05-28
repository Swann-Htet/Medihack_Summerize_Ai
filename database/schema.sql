-- =============================================================
-- AI Data Summarization System - MySQL Schema
-- Import via phpMyAdmin or:  mysql -u root < database/schema.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS `ai_summary_system`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `ai_summary_system`;

-- -------------------------------------------------------------
-- users
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id`         INT AUTO_INCREMENT PRIMARY KEY,
  `username`   VARCHAR(100) NOT NULL,
  `email`      VARCHAR(255) NOT NULL UNIQUE,
  `password`   VARCHAR(255) NOT NULL,
  `role`       VARCHAR(50)  NOT NULL DEFAULT 'user',
  `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- api_endpoints
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `api_endpoints` (
  `id`              INT AUTO_INCREMENT PRIMARY KEY,
  `endpoint_name`   VARCHAR(255) NOT NULL,
  `get_url`         TEXT         NOT NULL,
  `put_url`         TEXT,
  `api_key`         TEXT,
  `auth_header`     TEXT,
  `model_provider`  VARCHAR(50)  NOT NULL,
  `model_name`      VARCHAR(100) NOT NULL,
  `prompt_template` LONGTEXT,
  `status`          VARCHAR(20)  NOT NULL DEFAULT 'active',
  `created_at`      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_endpoints_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- summary_logs
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `summary_logs` (
  `id`              INT AUTO_INCREMENT PRIMARY KEY,
  `endpoint_id`     INT,
  `original_data`   LONGTEXT,
  `ai_summary`      LONGTEXT,
  `response_status` VARCHAR(50),
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_logs_endpoint` (`endpoint_id`),
  CONSTRAINT `fk_logs_endpoint` FOREIGN KEY (`endpoint_id`)
    REFERENCES `api_endpoints` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- ai_models
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_models` (
  `id`            INT AUTO_INCREMENT PRIMARY KEY,
  `provider_name` VARCHAR(50)  NOT NULL,
  `model_name`    VARCHAR(100) NOT NULL,
  `api_key`       TEXT,
  `status`        VARCHAR(20)  NOT NULL DEFAULT 'active',
  `created_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_models_provider` (`provider_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Seed: default models
-- -------------------------------------------------------------
INSERT INTO `ai_models` (`provider_name`, `model_name`, `status`) VALUES
  ('gemini', 'gemini-2.5-flash', 'active'),
  ('gemini', 'gemini-2.5-pro',   'active'),
  ('nvidia', 'meta/llama-3.1-70b-instruct',           'active'),
  ('nvidia', 'nvidia/llama-3.1-nemotron-70b-instruct', 'active');

-- -------------------------------------------------------------
-- Seed: default admin user (password: admin123 — change in prod)
-- bcrypt hash of "admin123"
-- -------------------------------------------------------------
INSERT INTO `users` (`username`, `email`, `password`, `role`) VALUES
  ('admin', 'admin@example.com',
   '$2a$10$XQXkx8qWqQ4ZF5tQ7d3GZeJ8w1J1g3rT3v5x5H5Y5y5Z5a5b5c5d5', 'admin');
