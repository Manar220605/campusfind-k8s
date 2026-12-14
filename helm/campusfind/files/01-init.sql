-- CampusFind database initialisation script.
-- Safe to run more than once (it never drops existing data).

CREATE DATABASE IF NOT EXISTS campusfind
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campusfind;

CREATE TABLE IF NOT EXISTS items (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name         VARCHAR(100) NOT NULL,
  description  TEXT NULL,
  type         ENUM('Lost', 'Found') NOT NULL,
  location     VARCHAR(150) NOT NULL,
  date         DATE NOT NULL,
  contact_info VARCHAR(150) NOT NULL,
  status       ENUM('Active', 'Resolved') NOT NULL DEFAULT 'Active',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_items_type (type),
  INDEX idx_items_status (status)
) ENGINE=InnoDB;
