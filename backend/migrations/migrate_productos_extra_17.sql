-- 17 productos extra para llegar a 21 en total con los 4 iniciales.
-- Convención de imágenes: ../assets/img/<id>.png (o .jpg si aplica). Sin prefijo "prod-".
-- Ejecutar en phpMyAdmin sobre winkey_db después de migrate_productos_carrito.sql (misma carpeta migrations/).
-- Añade los archivos PNG en assets/img/ con esos nombres (o actualiza main_img en SQL).

USE winkey_db;

INSERT INTO productos (id, name, brand, price, old_price, discount, rating, sold, stock, main_img, thumbnails, bullets, options, category) VALUES
(
  'g502x',
  'Logitech G502 X',
  'Logitech',
  420000,
  520000,
  '19% OFF',
  4.8,
  120,
  40,
  '../assets/img/g502x.png',
  JSON_ARRAY('../assets/img/g502x.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-bullseye', 'text', 'Sensor HERO 25K DPI.'),
    JSON_OBJECT('icon', 'fas fa-mouse', 'text', 'Interruptores híbridos Lightforce.')
  ),
  JSON_ARRAY('Negro'),
  'mouse'
),
(
  'deathadder-v3',
  'Razer DeathAdder V3',
  'Razer',
  389000,
  NULL,
  NULL,
  4.9,
  200,
  60,
  '../assets/img/deathadder-v3.png',
  JSON_ARRAY('../assets/img/deathadder-v3.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-crosshairs', 'text', 'Sensor Focus Pro 30K.'),
    JSON_OBJECT('icon', 'fas fa-feather', 'text', '59 g, diseño ergonómico derecho.')
  ),
  JSON_ARRAY('Negro'),
  'mouse'
),
(
  'glorious-model-o',
  'Glorious Model O',
  'Glorious',
  210000,
  NULL,
  NULL,
  4.7,
  95,
  35,
  '../assets/img/glorious-model-o.png',
  JSON_ARRAY('../assets/img/glorious-model-o.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-wind', 'text', 'Shell en honeycomb ultraligero.'),
    JSON_OBJECT('icon', 'fas fa-palette', 'text', 'RGB y cable paracord.')
  ),
  JSON_ARRAY('Negro/multicolor'),
  'mouse'
),
(
  'zowie-ec3',
  'Zowie EC3-C',
  'Zowie',
  350000,
  NULL,
  NULL,
  4.8,
  45,
  20,
  '../assets/img/zowie-ec3.png',
  JSON_ARRAY('../assets/img/zowie-ec3.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-gamepad', 'text', 'Favorito en FPS competitivo.'),
    JSON_OBJECT('icon', 'fas fa-plug', 'text', 'Cable paracord incluido.')
  ),
  JSON_ARRAY('Negro'),
  'mouse'
),
(
  'vgn-v98pro',
  'VGN V98 Pro',
  'VGN',
  520000,
  620000,
  '16% OFF',
  4.8,
  70,
  25,
  '../assets/img/vgn-v98pro.png',
  JSON_ARRAY('../assets/img/vgn-v98pro.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-keyboard', 'text', 'Layout 98%, switches mecánicos.'),
    JSON_OBJECT('icon', 'fas fa-battery-full', 'text', 'Batería de larga duración.')
  ),
  JSON_ARRAY('Negro/Verde'),
  'teclado'
),
(
  'keychron-k8',
  'Keychron K8',
  'Keychron',
  480000,
  NULL,
  NULL,
  4.6,
  55,
  30,
  '../assets/img/keychron-k8.png',
  JSON_ARRAY('../assets/img/keychron-k8.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-bluetooth-b', 'text', 'Bluetooth multipunto.'),
    JSON_OBJECT('icon', 'fas fa-keyboard', 'text', 'TKL, compatible Mac y Windows.')
  ),
  JSON_ARRAY('RGB', 'Sin RGB'),
  'teclado'
),
(
  'kz-zs10pro',
  'KZ ZS10 Pro',
  'KZ',
  120000,
  150000,
  '20% OFF',
  4.5,
  300,
  80,
  '../assets/img/kz-zs10pro.png',
  JSON_ARRAY('../assets/img/kz-zs10pro.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-headphones', 'text', '10 drivers híbridos por lado.'),
    JSON_OBJECT('icon', 'fas fa-cable', 'text', 'Cable reemplazable 2 pin.')
  ),
  JSON_ARRAY('Sin mic', 'Con mic'),
  'audio'
),
(
  'hyperx-cloud-alpha',
  'HyperX Cloud Alpha',
  'HyperX',
  380000,
  NULL,
  NULL,
  4.7,
  110,
  40,
  '../assets/img/hyperx-cloud-alpha.png',
  JSON_ARRAY('../assets/img/hyperx-cloud-alpha.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-headphones', 'text', 'Drivers duales para medios y graves.'),
    JSON_OBJECT('icon', 'fas fa-microphone', 'text', 'Micrófono desmontable con cancelación.')
  ),
  JSON_ARRAY('Negro/rojo'),
  'audio'
),
(
  'odyssey-g7',
  'Samsung Odyssey G7 27"',
  'Samsung',
  2100000,
  2500000,
  '16% OFF',
  4.9,
  40,
  15,
  '../assets/img/odyssey-g7.png',
  JSON_ARRAY('../assets/img/odyssey-g7.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-tv', 'text', 'Curvo 1000R, 240 Hz, 1 ms.'),
    JSON_OBJECT('icon', 'fas fa-adjust', 'text', 'QHD HDR600.')
  ),
  JSON_ARRAY('27"', '32"'),
  'monitor'
),
(
  'lg-ultragear-27',
  'LG UltraGear 27" IPS',
  'LG',
  1450000,
  NULL,
  NULL,
  4.8,
  65,
  22,
  '../assets/img/lg-ultragear-27.png',
  JSON_ARRAY('../assets/img/lg-ultragear-27.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-sync', 'text', '180 Hz, FreeSync Premium.'),
    JSON_OBJECT('icon', 'fas fa-palette', 'text', 'Panel IPS 1 ms GtG.')
  ),
  JSON_ARRAY('27GP850', '27GR95QE'),
  'monitor'
),
(
  'elgato-hd60x',
  'Elgato HD60 X',
  'Elgato',
  890000,
  NULL,
  NULL,
  4.8,
  35,
  18,
  '../assets/img/elgato-hd60x.png',
  JSON_ARRAY('../assets/img/elgato-hd60x.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-video', 'text', 'Captura 4K30 / 1080p60 HDR.'),
    JSON_OBJECT('icon', 'fas fa-plug', 'text', 'Plug and play para consolas y PC.')
  ),
  JSON_ARRAY('Estándar'),
  'streaming'
),
(
  'razer-seiren-mini',
  'Razer Seiren Mini',
  'Razer',
  280000,
  350000,
  '20% OFF',
  4.6,
  150,
  50,
  '../assets/img/razer-seiren-mini.png',
  JSON_ARRAY('../assets/img/razer-seiren-mini.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-microphone', 'text', 'Patrón supercardioide.'),
    JSON_OBJECT('icon', 'fas fa-compress', 'text', 'Ultra compacto para streaming.')
  ),
  JSON_ARRAY('Blanco'),
  'streaming'
),
(
  'cm-haf500',
  'Cooler Master HAF 500',
  'Cooler Master',
  650000,
  NULL,
  NULL,
  4.5,
  25,
  12,
  '../assets/img/cm-haf500.png',
  JSON_ARRAY('../assets/img/cm-haf500.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-fan', 'text', 'Gran flujo de aire frontal.'),
    JSON_OBJECT('icon', 'fas fa-expand', 'text', 'ATX, espacio para GPU larga.')
  ),
  JSON_ARRAY('Negro/multicolor'),
  'gabinetes'
),
(
  'seasonic-focus-750',
  'Seasonic Focus GX-750',
  'Seasonic',
  520000,
  NULL,
  NULL,
  4.9,
  80,
  35,
  '../assets/img/seasonic-focus-750.png',
  JSON_ARRAY('../assets/img/seasonic-focus-750.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-bolt', 'text', '750W 80+ Gold modular.'),
    JSON_OBJECT('icon', 'fas fa-shield-alt', 'text', '12 años de garantía (según región).')
  ),
  JSON_ARRAY('750W'),
  'fuentes'
),
(
  'deepcool-ak620',
  'DeepCool AK620',
  'DeepCool',
  290000,
  340000,
  '15% OFF',
  4.7,
  90,
  28,
  '../assets/img/deepcool-ak620.png',
  JSON_ARRAY('../assets/img/deepcool-ak620.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-snowflake', 'text', 'Torre doble 6 heatpipes.'),
    JSON_OBJECT('icon', 'fas fa-volume-mute', 'text', 'Ventiladores PWM silenciosos.')
  ),
  JSON_ARRAY('Negro'),
  'refrigeracion'
),
(
  'razer-strider-xxl',
  'Razer Strider XXL',
  'Razer',
  180000,
  NULL,
  NULL,
  4.6,
  200,
  70,
  '../assets/img/razer-strider-xxl.jpg',
  JSON_ARRAY('../assets/img/razer-strider-xxl.jpg'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-border-all', 'text', 'Híbrido speed/control.'),
    JSON_OBJECT('icon', 'fas fa-ruler-combined', 'text', 'Tamaño XXL para teclado y mouse.')
  ),
  JSON_ARRAY('XXL'),
  'alfombrillas'
),
(
  'xbox-elite-s2',
  'Xbox Elite Wireless Series 2',
  'Microsoft',
  980000,
  NULL,
  NULL,
  4.8,
  60,
  25,
  '../assets/img/xbox-elite-s2.png',
  JSON_ARRAY('../assets/img/xbox-elite-s2.png'),
  JSON_ARRAY(
    JSON_OBJECT('icon', 'fas fa-gamepad', 'text', 'Palancas ajustables y gatillos de recorrido corto.'),
    JSON_OBJECT('icon', 'fas fa-battery-full', 'text', 'Batería recargable + estuche.')
  ),
  JSON_ARRAY('Negro'),
  'mandos'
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
