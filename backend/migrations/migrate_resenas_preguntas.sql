-- WinKey: Tablas para Reseñas y Preguntas
USE winkey_db;

-- Tabla de Reseñas: vinculada a usuario y producto
CREATE TABLE IF NOT EXISTS resenas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  producto_id VARCHAR(100) NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  puntuacion TINYINT UNSIGNED NOT NULL DEFAULT 5, -- 1 a 5 estrellas
  titulo VARCHAR(150) NOT NULL,
  contenido TEXT NOT NULL,
  imagen_url VARCHAR(512) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_resenas_producto (producto_id),
  KEY idx_resenas_usuario (usuario_id),
  CONSTRAINT fk_resenas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de Preguntas: vinculada a usuario y producto
CREATE TABLE IF NOT EXISTS preguntas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  producto_id VARCHAR(100) NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  pregunta TEXT NOT NULL,
  respuesta TEXT NULL, -- Respuesta del admin o tienda
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_preguntas_producto (producto_id),
  KEY idx_preguntas_usuario (usuario_id),
    CONSTRAINT fk_preguntas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de Respuestas a Preguntas: permite que usuarios respondan a preguntas de otros
CREATE TABLE IF NOT EXISTS respuestas_preguntas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  pregunta_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  respuesta TEXT NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_respuestas_pregunta (pregunta_id),
  KEY idx_respuestas_usuario (usuario_id),
  CONSTRAINT fk_respuestas_pregunta
    FOREIGN KEY (pregunta_id) REFERENCES preguntas (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_respuestas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
