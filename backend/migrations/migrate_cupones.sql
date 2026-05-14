-- ============================================================
-- WinKey - Migración: Sistema de Cupones
-- Ejecutar en phpMyAdmin sobre la base winkey_db
-- ============================================================
USE winkey_db;

-- Tabla principal de cupones
CREATE TABLE IF NOT EXISTS cupones (
  id              INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  codigo          VARCHAR(50)     NOT NULL,
  descripcion     VARCHAR(255)    NULL,
  tipo            ENUM('porcentaje','fijo') NOT NULL DEFAULT 'porcentaje',
  valor           DECIMAL(10,2)   NOT NULL,              -- 10 = 10%  ó  20000 = $20.000 COP fijos
  minimo_compra   DECIMAL(12,2)   NOT NULL DEFAULT 0,   -- Subtotal mínimo del carrito para aplicar
  usos_maximos    INT UNSIGNED    NULL DEFAULT NULL,     -- NULL = sin límite de usos totales
  usos_actuales   INT UNSIGNED    NOT NULL DEFAULT 0,
  activo          TINYINT(1)      NOT NULL DEFAULT 1,
  expira_en       DATETIME        NULL,                  -- NULL = sin fecha de expiración
  creado_en       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cupones_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de trazabilidad: qué usuario usó qué cupón y cuándo
CREATE TABLE IF NOT EXISTS uso_cupones (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  usuario_id  INT UNSIGNED  NOT NULL,
  cupon_id    INT UNSIGNED  NOT NULL,
  usado_en    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_uso_por_usuario (usuario_id, cupon_id),   -- cada usuario solo puede usar el mismo cupón 1 vez
  KEY idx_uso_cupon (cupon_id),
  CONSTRAINT fk_uso_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_uso_cupon   FOREIGN KEY (cupon_id)   REFERENCES cupones(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- CUPONES DE EJEMPLO
-- (corre esta sección una sola vez para poblar datos de prueba)
-- ============================================================

INSERT IGNORE INTO cupones (codigo, descripcion, tipo, valor, minimo_compra, usos_maximos, activo, expira_en)
VALUES
  -- Sin expiración — 10% de descuento, mínimo $50.000, máximo 100 usos
  ('WINKEY10',
   '10% de descuento en tu compra (mínimo $50.000)',
   'porcentaje', 10, 50000, 100, 1, NULL),

  -- Sin expiración — $20.000 COP fijos sin mínimo, máximo 50 usos
  ('BIENVENIDO',
   '$20.000 de descuento de bienvenida (sin mínimo de compra)',
   'fijo', 20000, 0, 50, 1, NULL),

  -- Sin expiración — 15% para compras mayores a $100.000, máximo 30 usos
  ('GAMING15',
   '15% descuento en compras superiores a $100.000',
   'porcentaje', 15, 100000, 30, 1, NULL),

  -- TIEMPO LIMITADO — 20% OFF, sin mínimo, sin límite de usos, expira 31 mayo 2026
  ('MAYO2026',
   '20% OFF especial mes de mayo ¡Solo hasta el 31/05/2026!',
   'porcentaje', 20, 0, NULL, 1, '2026-05-31 23:59:59'),

  -- TIEMPO LIMITADO — $30.000 fijos, mínimo $80.000, máximo 20 usos, expira 15 junio 2026
  ('VERANO30K',
   '$30.000 de descuento de temporada (mínimo $80.000, expira 15/06/2026)',
   'fijo', 30000, 80000, 20, 1, '2026-06-15 23:59:59');


-- ============================================================
-- CÓMO AGREGAR MÁS CUPONES (guía rápida)
-- ============================================================
-- Simplemente ejecuta un INSERT con los campos que necesites:
--
-- CUPÓN DE PORCENTAJE sin límite de tiempo y sin límite de usos:
--   INSERT INTO cupones (codigo, descripcion, tipo, valor, minimo_compra, usos_maximos, activo, expira_en)
--   VALUES ('MICODIGO', 'Descripción del cupón', 'porcentaje', 10, 0, NULL, 1, NULL);
--
-- CUPÓN DE MONTO FIJO (en pesos COP) con fecha de expiración:
--   INSERT INTO cupones (codigo, descripcion, tipo, valor, minimo_compra, usos_maximos, activo, expira_en)
--   VALUES ('PROMO25K', 'Descripción', 'fijo', 25000, 50000, 100, 1, '2026-12-31 23:59:59');
--
-- CAMPOS EXPLICADOS:
--   codigo         → el código que escribe el usuario en el carrito (se guarda en mayúsculas)
--   descripcion    → texto que ve el usuario al aplicarlo
--   tipo           → 'porcentaje' (ej: 10%) ó 'fijo' (ej: $20.000 COP)
--   valor          → el número: 10 para 10%, ó 20000 para $20.000 COP
--   minimo_compra  → subtotal mínimo del carrito para poder usar el cupón (0 = sin mínimo)
--   usos_maximos   → cuántas veces puede usarse entre TODOS los usuarios (NULL = ilimitado)
--   activo         → 1 = activo, 0 = desactivado (no aparece ni se puede usar)
--   expira_en      → fecha y hora en formato 'YYYY-MM-DD HH:MM:SS' (NULL = nunca expira)
--
-- PARA DESACTIVAR UN CUPÓN existente sin borrarlo:
--   UPDATE cupones SET activo = 0 WHERE codigo = 'MICODIGO';
--
-- PARA VER TODOS LOS CUPONES y sus usos:
--   SELECT codigo, tipo, valor, usos_actuales, usos_maximos, expira_en, activo FROM cupones;
