-- =============================================================================
-- WinKey — Actualizar tabla `direcciones` al modelo actual (texto libre + CP)
-- Ejecuta este script en phpMyAdmin sobre la base `winkey_db`.
--
-- Qué hace:
--   1) Añade la columna `codigo_postal` si aún no existe (si ya existe, verás
--      un error en ese solo paso: ignóralo y continúa con el bloque 2).
--   2) Ajusta tipos y tamaños para ciudad, barrio y departamento escritos a mano.
--   3) Opcional: deja todas las filas con país Colombia (descomenta si lo necesitas).
-- =============================================================================

USE winkey_db;

-- ----------------------------------------------------------------------------- 
-- 1) Columna código postal (omitir si phpMyAdmin dice "Duplicate column name")
-- ----------------------------------------------------------------------------- 
ALTER TABLE direcciones
  ADD COLUMN codigo_postal VARCHAR(20) NOT NULL DEFAULT '' AFTER barrio;

-- -----------------------------------------------------------------------------
-- 2) Alinear columnas con el formulario actual (valores más largos permitidos)
-- -----------------------------------------------------------------------------
ALTER TABLE direcciones
  MODIFY COLUMN pais VARCHAR(80) NOT NULL DEFAULT 'Colombia',
  MODIFY COLUMN departamento VARCHAR(160) NOT NULL,
  MODIFY COLUMN direccion VARCHAR(255) NOT NULL,
  MODIFY COLUMN ciudad VARCHAR(160) NOT NULL,
  MODIFY COLUMN barrio VARCHAR(200) NOT NULL,
  MODIFY COLUMN codigo_postal VARCHAR(20) NOT NULL DEFAULT '';

-- -----------------------------------------------------------------------------
-- 3) OPCIONAL: forzar país Colombia en direcciones antiguas (otros países / vacío)
-- Descomenta las dos líneas siguientes si quieres unificar todo a Colombia:
-- -----------------------------------------------------------------------------
-- UPDATE direcciones SET pais = 'Colombia' WHERE pais IS NULL OR TRIM(pais) = '';
-- UPDATE direcciones SET pais = 'Colombia' WHERE pais <> 'Colombia';
