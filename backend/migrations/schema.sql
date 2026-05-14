-- WinKey - Base de datos mínima (MySQL 8+)
-- Ejecutar como usuario con permisos (p. ej. root) una sola vez.

CREATE DATABASE IF NOT EXISTS winkey_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE winkey_db;

-- Un usuario tiene muchas direcciones (1:N)
CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(40) NULL,
  genero VARCHAR(40) NULL,
  avatar VARCHAR(512) NULL DEFAULT '../assets/img/perfil.jpg',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS direcciones (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  pais VARCHAR(80) NOT NULL DEFAULT 'Colombia',
  departamento VARCHAR(160) NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  ciudad VARCHAR(160) NOT NULL,
  barrio VARCHAR(200) NOT NULL,
  codigo_postal VARCHAR(20) NOT NULL DEFAULT '',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_direcciones_usuario (usuario_id),
  CONSTRAINT fk_direcciones_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
