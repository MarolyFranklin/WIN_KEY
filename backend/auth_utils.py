from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
import jwt

from config import JWT_EXPIRES_SECONDS, JWT_SECRET


def hash_password(plain: str) -> str:
    """Convierte la contraseña en texto plano a un hash (bcrypt guarda sal y algoritmo dentro)."""
    data = plain.encode("utf-8")
    hashed = bcrypt.hashpw(data, bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain: str, stored_hash: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), stored_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user_id: int) -> str:
    """
    JWT en 4 ideas simples:
    1) El "payload" es un JSON con datos (aquí: id de usuario y fechas).
    2) El servidor firma ese JSON con JWT_SECRET; nadie puede falsificarlo sin la clave.
    3) El cliente envía el token en cada petición (cabecera Authorization: Bearer ...).
    4) El servidor verifica la firma y lee user_id para saber quién es el usuario.
    """
    now = datetime.now(timezone.utc)
    exp = now + timedelta(seconds=JWT_EXPIRES_SECONDS)
    payload = {"sub": str(user_id), "iat": int(now.timestamp()), "exp": int(exp.timestamp())}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def decode_access_token(token: str) -> Optional[int]:
    try:
        data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return int(data["sub"])
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, KeyError, ValueError):
        return None
