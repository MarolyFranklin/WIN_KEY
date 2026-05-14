"""
Decoradores reutilizables para rutas que exigen usuario logueado (JWT).
Misma lógica que en routes.py: Authorization: Bearer <token>.
"""

from functools import wraps

from flask import g, jsonify, request

from auth_utils import decode_access_token


def json_error(message: str, status: int = 400):
    return jsonify({"ok": False, "error": message}), status


def _user_id_from_header():
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    token = auth[len("Bearer ") :].strip()
    if not token:
        return None
    return decode_access_token(token)


def login_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        uid = _user_id_from_header()
        if uid is None:
            return json_error("Token inválido o ausente", 401)
        g.current_user_id = uid
        return f(*args, **kwargs)

    return wrapper
