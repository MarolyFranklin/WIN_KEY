-- Si ya creaste la base antes, ejecuta esto en phpMyAdmin para alargar la columna avatar (URLs de fotos subidas).
USE winkey_db;
ALTER TABLE usuarios MODIFY avatar VARCHAR(512) NULL DEFAULT '../assets/img/perfil.jpg';
