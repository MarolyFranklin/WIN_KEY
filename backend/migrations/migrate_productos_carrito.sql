-- Tablas de catálogo y carrito (MySQL 8+). Ejecutar sobre la BD winkey_db existente.
-- Si aún no tienes la base, ejecuta antes migrations/schema.sql (desde esta carpeta)

USE winkey_db;

-- Catálogo: mismos campos que assets/js/productsData.js (nombres en snake_case en SQL, JSON en API)
CREATE TABLE IF NOT EXISTS productos (
  id VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(120) NOT NULL,
  price INT UNSIGNED NOT NULL,
  old_price INT UNSIGNED NULL,
  discount VARCHAR(40) NULL,
  rating DECIMAL(3,2) NOT NULL DEFAULT 0,
  sold INT UNSIGNED NOT NULL DEFAULT 0,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  main_img VARCHAR(512) NOT NULL,
  thumbnails JSON NOT NULL,
  bullets JSON NOT NULL,
  options JSON NOT NULL,
  category VARCHAR(64) NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_productos_category (category),
  KEY idx_productos_brand (brand),
  KEY idx_productos_price (price)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Líneas del carrito por usuario (requiere sesión / JWT)
CREATE TABLE IF NOT EXISTS carrito_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  producto_id VARCHAR(64) NOT NULL,
  cantidad INT UNSIGNED NOT NULL DEFAULT 1,
  opcion VARCHAR(120) NOT NULL DEFAULT '',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_carrito_usuario_producto_opcion (usuario_id, producto_id, opcion),
  KEY idx_carrito_usuario (usuario_id),
  CONSTRAINT fk_carrito_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_carrito_producto FOREIGN KEY (producto_id) REFERENCES productos (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales (mismo contenido que productsData.js). Si ya existen IDs, se ignoran errores al re-ejecutar:
INSERT INTO productos (id, name, brand, price, old_price, discount, rating, sold, stock, main_img, thumbnails, bullets, options, category) VALUES
(
  'performer',
  'Aful Performer 5+2',
  'Aful',
  900000,
  NULL,
  NULL,
  4.90,
  20,
  12,
  '../assets/img/Aful Performe 5+2.png',
  JSON_ARRAY('../assets/img/Aful Performe 5+2.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-microchip', 'text', 'Tecnología Híbrida 7-Drivers: Sistema avanzado 2DD + 4BA + 1 Micro Planar.'),
    JSON_OBJECT('icon', 'fas fa-vector-square', 'text', 'Acústica 3D Avanzada: Estructura de tubo acústico 3D premium.'),
    JSON_OBJECT('icon', 'fas fa-wave-square', 'text', 'Rango de Frecuencia: Respuesta de 10 Hz a 35 kHz.'),
    JSON_OBJECT('icon', 'fas fa-link', 'text', 'Conectividad Dual: Compatible con 3.5 mm y 4.4 mm.')
  ),
  JSON_ARRAY('3.5mm', '4.4mm'),
  'audio'
),
(
  'a60',
  'Bloody A60',
  'Bloody',
  188000,
  235000,
  '20% OFF',
  4.80,
  150,
  45,
  '../assets/img/bloddy a60.png',
  JSON_ARRAY('../assets/img/bloddy a60.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-bolt', 'text', 'Light Strike Technology: Respuesta de 0.2ms ultra-rápida.'),
    JSON_OBJECT('icon', 'fas fa-crosshairs', 'text', 'Sensor de Precisión: Hasta 6200 CPI para gaming competitivo.'),
    JSON_OBJECT('icon', 'fas fa-fingerprint', 'text', 'Switches Infrarrojos: Durabilidad extrema de 20 millones de clics.'),
    JSON_OBJECT('icon', 'fas fa-shield-alt', 'text', 'Cuerpo Ergonómico: Diseñado para agarre de palma y garra.')
  ),
  JSON_ARRAY('Negro'),
  'mouse'
),
(
  'ak820',
  'AK820 MAX',
  'Ajazz',
  188000,
  235000,
  '40% OFF',
  4.70,
  85,
  30,
  '../assets/img/AJAZZ AK820.png',
  JSON_ARRAY('../assets/img/AJAZZ AK820.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-keyboard', 'text', 'Formato 75%: Compacto y funcional con perilla de volumen.'),
    JSON_OBJECT('icon', 'fas fa-layer-group', 'text', 'Gasket Mount: Escritura suave y acústicamente amortiguada.'),
    JSON_OBJECT('icon', 'fas fa-wifi', 'text', 'Triple Conexión: BT 5.0, 2.4GHz y puerto USB-C.'),
    JSON_OBJECT('icon', 'fas fa-palette', 'text', 'RGB Personalizable: Múltiples efectos de iluminación dinámica.')
  ),
  JSON_ARRAY('Negro/rojo'),
  'teclado'
),
(
  'strix',
  'Strix OLED',
  'Asus',
  1300000,
  NULL,
  NULL,
  4.90,
  10,
  5,
  '../assets/img/Asus Strix OLED.png',
  JSON_ARRAY('../assets/img/Asus Strix OLED.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-tv', 'text', 'Panel OLED: Negros infinitos y contraste asombroso.'),
    JSON_OBJECT('icon', 'fas fa-tachometer-alt', 'text', 'Tiempo de respuesta: 0.03ms (GtG) para máximo desempeño.'),
    JSON_OBJECT('icon', 'fas fa-sync-alt', 'text', 'Frecuencia: Hasta 240Hz para fluidez total.'),
    JSON_OBJECT('icon', 'fas fa-microchip', 'text', 'Tecnología G-Sync: Sincronización perfecta sin tearing.')
  ),
  JSON_ARRAY('24"', '27"'),
  'monitor'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  brand = VALUES(brand),
  price = VALUES(price),
  old_price = VALUES(old_price),
  discount = VALUES(discount),
  rating = VALUES(rating),
  sold = VALUES(sold),
  stock = VALUES(stock),
  main_img = VALUES(main_img),
  thumbnails = VALUES(thumbnails),
  bullets = VALUES(bullets),
  options = VALUES(options),
  category = VALUES(category);
