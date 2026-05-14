import os
from io import StringIO
from pathlib import Path

from dotenv import load_dotenv

# Cargar .env siempre desde la carpeta donde está este archivo (backend/),
# aunque ejecutes: python app.py, python backend/app.py o desde otra ruta.
_BASE_DIR = Path(__file__).resolve().parent
_ENV_PATH = _BASE_DIR / ".env"


def _load_dotenv_robust() -> None:
    """
    El Bloc de notas de Windows a veces guarda .env en UTF-16; Flask/python-dotenv
    esperan UTF-8 y fallan con UnicodeDecodeError. Leemos bytes y decodificamos.
    """
    if not _ENV_PATH.is_file():
        return
    try:
        raw = _ENV_PATH.read_bytes()
        if raw.startswith(b"\xff\xfe") or raw.startswith(b"\xfe\xff"):
            text = raw.decode("utf-16")
        else:
            text = raw.decode("utf-8-sig")
        load_dotenv(stream=StringIO(text))
    except (UnicodeDecodeError, OSError, ValueError):
        pass


_load_dotenv_robust()


def _get_int(name: str, default: int) -> int:
    raw = os.getenv(name)
    if raw is None or raw.strip() == "":
        return default
    try:
        return int(raw)
    except ValueError:
        return default


MYSQL_HOST = os.getenv("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT = _get_int("MYSQL_PORT", 3306)
MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "")
MYSQL_DB = os.getenv("MYSQL_DB", "winkey_db")

JWT_SECRET = os.getenv("JWT_SECRET", "dev-inseguro-cambiar-en-produccion")
JWT_EXPIRES_SECONDS = _get_int("JWT_EXPIRES_SECONDS", 604800)
