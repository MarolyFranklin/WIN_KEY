"""
Punto de entrada de la API WinKey.

Ejecutar desde la carpeta backend:
    python app.py
"""

import pymysql #librería para conectarse con MySQL desde Python.
from pathlib import Path #librería para manejar rutas de archivos de forma segura y ordenada.

from flask import Flask, jsonify, send_from_directory #librería para crear la aplicación web, devolver respuestas JSON y servir archivos estáticos.
from flask_cors import CORS #Permite que el frontend (React, HTML, etc.) pueda comunicarse con Flask sin errores de CORS.
from werkzeug.utils import secure_filename #librería para asegurar que los nombres de archivos sean seguros al subirlos (evita caracteres peligrosos).

from config import MYSQL_DB, MYSQL_HOST, MYSQL_PORT, MYSQL_USER #Trae datos de configuración de MySQL desde config.py
from routes import bp as api_bp #rutas de autenticación o usuarios.
from routes_carrito import bp as carrito_bp #rutas de carrito
from routes_cupones import bp as cupones_bp #rutas de cupones de descuento
from routes_productos import bp as productos_bp #rutas de catálogo y búsqueda de productos.
from routes_feedback import bp as feedback_bp #rutas de reseñas y preguntas
from routes_pedidos import bp as pedidos_bp #rutas de pedidos y stock

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"


# Crea la aplicación Flask, configura CORS, asegura el directorio de uploads y registra los blueprints de rutas.
def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    @app.get("/uploads/<filename>")
    def serve_upload(filename):
        if "/" in filename or "\\" in filename or ".." in filename:
            return jsonify({"ok": False, "error": "Archivo no válido"}), 404
        safe = secure_filename(filename)
        if not safe or not (UPLOAD_DIR / safe).is_file():
            return jsonify({"ok": False, "error": "No encontrado"}), 404
        return send_from_directory(UPLOAD_DIR, safe)

    # Blueprints bajo /api: auth y usuario (routes), catálogo y búsqueda (routes_productos), carrito con JWT (routes_carrito).
    app.register_blueprint(api_bp, url_prefix="/api")
    app.register_blueprint(productos_bp, url_prefix="/api")
    app.register_blueprint(carrito_bp, url_prefix="/api")
    app.register_blueprint(cupones_bp, url_prefix="/api")
    app.register_blueprint(feedback_bp, url_prefix="/api")
    app.register_blueprint(pedidos_bp, url_prefix="/api")

    @app.get("/health")
    def health():
        return jsonify({"ok": True, "service": "winkey-api"}) #Ruta para comprobar que la API está corriendo (sin probar MySQL).

    @app.get("/api/health/mysql")
    def health_mysql():
        """Comprueba que Python llega a MySQL (útil si phpMyAdmin funciona pero Flask no guarda)."""
        from db import get_conn

        try:
            conn = get_conn()
            try:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1 AS ok")
                    cur.fetchone()
            finally:
                conn.close()
            return jsonify(
                {
                    "ok": True,
                    "mysql": True,
                    "host": MYSQL_HOST,
                    "port": MYSQL_PORT,
                    "user": MYSQL_USER,
                    "database": MYSQL_DB,
                }
            )
        except pymysql.err.OperationalError as e:
            return (
                jsonify(
                    {
                        "ok": False,
                        "mysql": False,
                        "error": str(e),
                        "hint": "Inicia MySQL en XAMPP. Si usas root sin clave, en backend/.env pon MYSQL_PASSWORD= vacío.",
                    }
                ),
                503,
            )
        except pymysql.err.ProgrammingError as e:
            return (
                jsonify(
                    {
                        "ok": False,
                        "mysql": False,
                        "error": str(e),
                        "hint": "Crea la base winkey_db ejecutando backend/migrations/schema.sql en phpMyAdmin.",
                    }
                ),
                503,
            )

    @app.errorhandler(pymysql.err.OperationalError)
    def handle_mysql_operational(err):
        return (
            jsonify(
                {
                    "ok": False,
                    "error": "No se pudo conectar a MySQL.",
                    "detail": str(err),
                    "hint": "XAMPP: puerto 3306, usuario root. Revisa backend/.env (MYSQL_PASSWORD vacío si no tienes clave).",
                }
            ),
            503,
        )

    @app.errorhandler(pymysql.err.ProgrammingError)
    def handle_mysql_programming(err):
        return (
            jsonify(
                {
                    "ok": False,
                    "error": "Error en la base de datos (¿existe winkey_db?).",
                    "detail": str(err),
                    "hint": "Ejecuta backend/migrations/schema.sql en phpMyAdmin.",
                }
            ),
            503,
        )

    return app


if __name__ == "__main__":
    # Ya cargamos .env en config.py (con codificación correcta). Evitar la segunda
    # carga de Flask, que usa solo UTF-8 y rompe si .env está en UTF-16 (Bloc de notas).
    create_app().run(host="0.0.0.0", port=5000, debug=True, load_dotenv=False)
