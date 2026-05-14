-- Opcional: quita el prefijo "prod-" en main_img si tu carpeta usa g502x.png y no prod-g502x.png.

USE winkey_db;

UPDATE productos
SET main_img = REPLACE(main_img, '/prod-', '/')
WHERE main_img LIKE '%/prod-%';
