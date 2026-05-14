from functools import wraps
from pathlib import Path
from typing import Optional
import secrets
import time

import pymysql
from flask import Blueprint, g, jsonify, request
from werkzeug.utils import secure_filename

from auth_utils import create_access_token, decode_access_token, hash_password, verify_password
from db import get_conn

bp = Blueprint("api", __name__)
_ERR_INTEGRITY = pymysql.err.IntegrityError


def _json_error(message: str, status: int = 400):
    return jsonify({"ok": False, "error": message}), status


def _require_user_id():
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
        uid = _require_user_id()
        if uid is None:
            return _json_error("Token inválido o ausente", 401)
        g.current_user_id = uid
        return f(*args, **kwargs)

    return wrapper


def _oauth_sync_user(email: str, nombre: str, avatar: Optional[str]) -> int:
    """Busca por email o crea usuario OAuth (contraseña aleatoria). Devuelve id."""
    email = (email or "").strip().lower()
    if not email:
        raise ValueError("missing_email")
    nombre = (nombre or "").strip() or (email.split("@")[0] or "Usuario")
    conn = get_conn()
    uid = None
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM usuarios WHERE email = %s LIMIT 1", (email,))
            row = cur.fetchone()
            if row:
                uid = row["id"]
            else:
                pw_hash = hash_password(secrets.token_urlsafe(48))
                cur.execute(
                    """
                    INSERT INTO usuarios (nombre, email, password_hash, avatar)
                    VALUES (%s, %s, %s, %s)
                    """,
                    (nombre, email, pw_hash, avatar),
                )
                conn.commit()
                uid = cur.lastrowid
    except _ERR_INTEGRITY:
        conn.rollback()
        raise ValueError("integrity") from None
    finally:
        conn.close()
    return int(uid)


def _login_response_for_uid(uid: int, picture_fallback: Optional[str] = None):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, nombre, email, avatar FROM usuarios WHERE id = %s",
                (uid,),
            )
            u = cur.fetchone()
    finally:
        conn.close()
    if not u:
        return _json_error("Usuario no encontrado", 404)
    jwt_token = create_access_token(uid)
    avatar = u["avatar"] or picture_fallback or "../assets/img/perfil.jpg"
    return jsonify(
        {
            "ok": True,
            "token": jwt_token,
            "user_id": uid,
            "user": {
                "nombre": u["nombre"],
                "name": u["nombre"],
                "email": u["email"],
                "avatar": avatar,
            },
        }
    )


@bp.post("/auth/register")
def register():
    """
    Campos alineados con el formulario de registro y con lo pedido en el enunciado:
    - email, password (obligatorios)
    - nombre (opcional en el HTML actual; si falta se deriva del correo)
    - confirm_password (opcional; si viene, debe coincidir con password)
    """
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    nombre = (body.get("nombre") or body.get("name") or "").strip()
    confirm = body.get("confirm_password")

    if not email or not password:
        return _json_error("Faltan email o password")
    if confirm is not None and confirm != password:
        return _json_error("Las contraseñas no coinciden")
    if not nombre:
        nombre = email.split("@")[0] or "Usuario"

    pw_hash = hash_password(password)
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM usuarios WHERE email = %s", (email,))
            if cur.fetchone():
                return _json_error("El correo ya está registrado", 409)
            cur.execute(
                "INSERT INTO usuarios (nombre, email, password_hash) VALUES (%s, %s, %s)",
                (nombre, email, pw_hash),
            )
            conn.commit()
            uid = cur.lastrowid
    except _ERR_INTEGRITY:
        conn.rollback()
        return _json_error("El correo ya está registrado", 409)
    finally:
        conn.close()

    conn2 = get_conn()
    try:
        with conn2.cursor() as cur:
            cur.execute(
                "SELECT nombre, email, avatar FROM usuarios WHERE id = %s",
                (uid,),
            )
            u = cur.fetchone()
    finally:
        conn2.close()

    token = create_access_token(uid)
    return (
        jsonify(
            {
                "ok": True,
                "token": token,
                "user_id": uid,
                "user": {
                    "nombre": u["nombre"],
                    "name": u["nombre"],
                    "email": u["email"],
                    "avatar": u["avatar"] or "../assets/img/perfil.jpg",
                },
            }
        ),
        201,
    )


def _simulated_social_login(email: str, nombre: str):
    """Login/registro simulado por red social (sin OAuth)."""
    email = (email or "").strip().lower()
    nombre = (nombre or "").strip()
    if not email or not nombre:
        return _json_error("Indica nombre y correo electrónico.")
    try:
        uid = _oauth_sync_user(email, nombre, None)
    except ValueError as exc:
        if str(exc) == "integrity":
            return _json_error("No se pudo crear la cuenta.", 409)
        return _json_error("Correo no válido.")
    return _login_response_for_uid(uid)


def _simulated_email_nombre_from_body():
    body = request.get_json(silent=True) or {}
    return (
        (body.get("email") or "").strip().lower(),
        (body.get("nombre") or body.get("name") or "").strip(),
    )


@bp.post("/auth/google")
def auth_google():
    return _simulated_social_login(*_simulated_email_nombre_from_body())


@bp.post("/auth/facebook")
def auth_facebook():
    return _simulated_social_login(*_simulated_email_nombre_from_body())


@bp.post("/auth/apple")
def auth_apple():
    return _simulated_social_login(*_simulated_email_nombre_from_body())


@bp.post("/auth/x")
def auth_x():
    """Simulación X: recibe username (@opcional) y nombre; el correo interno es x_usuario@sim.winkey.local."""
    body = request.get_json(silent=True) or {}
    raw = (body.get("username") or body.get("handle") or "").strip().lstrip("@")
    nombre = (body.get("nombre") or body.get("name") or "").strip()
    if not raw:
        return _json_error("Indica tu usuario de X.")
    if not nombre:
        return _json_error("Indica nombre.")
    safe = "".join(c for c in raw if c.isalnum() or c in "_") or "user"
    email = f"x_{safe.lower()}@sim.winkey.local"
    return _simulated_social_login(email, nombre)


@bp.post("/auth/social-login-check")
def social_login_check():
    """
    Login social para la pantalla de LOGIN (no registro).
    Solo inicia sesión si el email ya existe en la base de datos.
    Si el usuario NO está registrado, devuelve {'ok': False, 'registered': False}
    para que el frontend redirija al formulario de registro.
    Para X/Twitter usa el username para construir el email interno.
    """
    body = request.get_json(silent=True) or {}
    provider = (body.get("provider") or "").strip().lower()

    # Determinar el email según el proveedor
    if provider == "twitter":
        raw = (body.get("username") or "").strip().lstrip("@")
        if not raw:
            return _json_error("Indica tu usuario de X.")
        safe  = "".join(c for c in raw if c.isalnum() or c in "_") or "user"
        email = f"x_{safe.lower()}@sim.winkey.local"
    else:
        email = (body.get("email") or "").strip().lower()
        if not email:
            return _json_error("Indica un correo electrónico.")

    # Buscar si el usuario existe
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id FROM usuarios WHERE email = %s LIMIT 1",
                (email,),
            )
            row = cur.fetchone()
    finally:
        conn.close()

    if not row:
        # No está registrado → frontend redirige al registro
        return jsonify({"ok": False, "registered": False,
                        "error": "No encontramos una cuenta con ese correo. ¿Quieres registrarte?"}), 404

    return _login_response_for_uid(int(row["id"]))



@bp.post("/auth/login")
def login():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    if not email or not password:
        return _json_error("Faltan email o password")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, password_hash, nombre, email, avatar
                FROM usuarios WHERE email = %s LIMIT 1
                """,
                (email,),
            )
            row = cur.fetchone()
    finally:
        conn.close()

    if not row or not verify_password(password, row["password_hash"]):
        return _json_error("Credenciales incorrectas", 401)

    token = create_access_token(row["id"])
    return jsonify(
        {
            "ok": True,
            "token": token,
            "user_id": row["id"],
            "user": {
                "nombre": row["nombre"],
                "name": row["nombre"],
                "email": row["email"],
                "avatar": row["avatar"] or "../assets/img/perfil.jpg",
            },
        }
    )


@bp.get("/me")
@login_required
def get_me():
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, nombre, email, telefono, genero, avatar
                FROM usuarios WHERE id = %s
                """,
                (g.current_user_id,),
            )
            u = cur.fetchone()
    finally:
        conn.close()

    if not u:
        return _json_error("Usuario no encontrado", 404)

    # `name` duplica `nombre` para compatibilidad con winkey_user en assets/js/main.js
    return jsonify(
        {
            "ok": True,
            "user": {
                "id": u["id"],
                "nombre": u["nombre"],
                "name": u["nombre"],
                "email": u["email"],
                "telefono": u["telefono"],
                "genero": u["genero"],
                "avatar": u["avatar"],
            },
        }
    )


@bp.put("/me")
@login_required
def update_me():
    """
    Mismos nombres que los inputs de usuario/perfil.html:
    nombre, email, telefono, genero (avatar opcional).
    """
    body = request.get_json(silent=True) or {}
    nombre = body.get("nombre")
    email = (body.get("email") or "").strip().lower() if body.get("email") is not None else None
    telefono = body.get("telefono")
    genero = body.get("genero")
    avatar = body.get("avatar")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id, email FROM usuarios WHERE id = %s", (g.current_user_id,))
            current = cur.fetchone()
            if not current:
                return _json_error("Usuario no encontrado", 404)

            new_email = email if email is not None else current["email"]
            if new_email != current["email"]:
                cur.execute(
                    "SELECT id FROM usuarios WHERE email = %s AND id <> %s",
                    (new_email, g.current_user_id),
                )
                if cur.fetchone():
                    return _json_error("Ese correo ya lo usa otro usuario", 409)

            sets = []
            params = []
            if nombre is not None:
                sets.append("nombre = %s")
                params.append(nombre)
            if email is not None:
                sets.append("email = %s")
                params.append(new_email)
            if telefono is not None:
                sets.append("telefono = %s")
                params.append(telefono)
            if genero is not None:
                sets.append("genero = %s")
                params.append(genero)
            if avatar is not None:
                sets.append("avatar = %s")
                params.append(avatar)

            if not sets:
                return _json_error("No hay campos para actualizar")

            params.append(g.current_user_id)
            sql = f"UPDATE usuarios SET {', '.join(sets)} WHERE id = %s"
            cur.execute(sql, tuple(params))
            conn.commit()

            cur.execute(
                "SELECT id, nombre, email, telefono, genero, avatar FROM usuarios WHERE id = %s",
                (g.current_user_id,),
            )
            u = cur.fetchone()
    except _ERR_INTEGRITY:
        conn.rollback()
        return _json_error("No se pudo actualizar (correo duplicado)", 409)
    finally:
        conn.close()

    return jsonify(
        {
            "ok": True,
            "user": {
                "id": u["id"],
                "nombre": u["nombre"],
                "name": u["nombre"],
                "email": u["email"],
                "telefono": u["telefono"],
                "genero": u["genero"],
                "avatar": u["avatar"],
            },
        }
    )


@bp.put("/me/password")
@login_required
def change_password():
    """Cambiar contraseña: exige la actual y valida la nueva."""
    body = request.get_json(silent=True) or {}
    current = body.get("current_password") or body.get("password_actual") or ""
    new_pw = body.get("new_password") or body.get("password_nueva") or ""
    confirm = body.get("confirm_password")

    if not current or not new_pw:
        return _json_error("Indica la contraseña actual y la nueva.")
    if confirm is not None and confirm != new_pw:
        return _json_error("La nueva contraseña y la confirmación no coinciden.")
    if len(new_pw) < 6:
        return _json_error("La nueva contraseña debe tener al menos 6 caracteres.")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT password_hash FROM usuarios WHERE id = %s",
                (g.current_user_id,),
            )
            row = cur.fetchone()
    finally:
        conn.close()

    if not row or not verify_password(current, row["password_hash"]):
        return _json_error("La contraseña actual no es correcta.", 401)

    new_hash = hash_password(new_pw)
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE usuarios SET password_hash = %s WHERE id = %s",
                (new_hash, g.current_user_id),
            )
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True, "message": "Contraseña actualizada correctamente."})


_MAX_AVATAR_BYTES = 2 * 1024 * 1024
_ALLOWED_AVATAR_EXT = {".jpg", ".jpeg", ".png", ".webp"}


@bp.post("/me/avatar")
@login_required
def upload_avatar():
    """Sube una foto de perfil (multipart, campo 'photo') y actualiza la URL en MySQL."""
    if "photo" not in request.files:
        return _json_error("No se envió ninguna imagen")

    f = request.files["photo"]
    if f is None or f.filename == "":
        return _json_error("Archivo vacío")

    ext = Path(f.filename).suffix.lower()
    if ext not in _ALLOWED_AVATAR_EXT:
        return _json_error("Formato no permitido. Usa JPG, PNG o WEBP.")

    raw = f.read(_MAX_AVATAR_BYTES + 1)
    if len(raw) > _MAX_AVATAR_BYTES:
        return _json_error("La imagen no puede superar 2 MB.")

    upload_dir = Path(__file__).resolve().parent / "uploads"
    upload_dir.mkdir(parents=True, exist_ok=True)

    fname = secure_filename(f"user_{g.current_user_id}_{int(time.time())}{ext}")
    dest = upload_dir / fname
    dest.write_bytes(raw)

    public_url = request.host_url.rstrip("/") + f"/uploads/{fname}"

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE usuarios SET avatar = %s WHERE id = %s",
                (public_url, g.current_user_id),
            )
            conn.commit()
            cur.execute(
                "SELECT id, nombre, email, telefono, genero, avatar FROM usuarios WHERE id = %s",
                (g.current_user_id,),
            )
            u = cur.fetchone()
    finally:
        conn.close()

    return jsonify(
        {
            "ok": True,
            "avatar": public_url,
            "user": {
                "id": u["id"],
                "nombre": u["nombre"],
                "name": u["nombre"],
                "email": u["email"],
                "telefono": u["telefono"],
                "genero": u["genero"],
                "avatar": u["avatar"],
            },
        }
    )


@bp.get("/direcciones")
@login_required
def list_addresses():
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, pais, departamento, direccion, ciudad, barrio, codigo_postal
                FROM direcciones WHERE usuario_id = %s ORDER BY id ASC
                """,
                (g.current_user_id,),
            )
            rows = cur.fetchall()
    finally:
        conn.close()

    out = []
    for r in rows:
        out.append(
            {
                "id": r["id"],
                "country": r["pais"],
                "dept": r["departamento"],
                "address": r["direccion"],
                "city": r["ciudad"],
                "barrio": r["barrio"],
                "codigo_postal": r.get("codigo_postal") or "",
            }
        )
    return jsonify({"ok": True, "direcciones": out})


@bp.post("/direcciones")
@login_required
def create_address():
    body = request.get_json(silent=True) or {}
    pais = (body.get("country") or body.get("pais") or "").strip()
    departamento = (body.get("dept") or body.get("departamento") or "").strip()
    direccion = (body.get("address") or body.get("direccion") or "").strip()
    ciudad = (body.get("city") or body.get("ciudad") or "").strip()
    barrio = (
        body.get("barrio")
        or body.get("neighborhood")
        or body.get("neighborhood-input")
        or ""
    )
    barrio = str(barrio).strip()
    codigo_postal = (body.get("codigo_postal") or body.get("postal_code") or "").strip()

    pais = pais or "Colombia"
    if not all([departamento, direccion, ciudad, barrio]):
        return _json_error("Faltan campos obligatorios: departamento, dirección, ciudad y barrio. País: Colombia.")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO direcciones (usuario_id, pais, departamento, direccion, ciudad, barrio, codigo_postal)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (g.current_user_id, pais, departamento, direccion, ciudad, barrio, codigo_postal),
            )
            conn.commit()
            new_id = cur.lastrowid
    finally:
        conn.close()

    return jsonify({"ok": True, "id": new_id}), 201


@bp.put("/direcciones/<int:address_id>")
@login_required
def update_address(address_id: int):
    body = request.get_json(silent=True) or {}

    fields = {
        "pais": body.get("country") or body.get("pais"),
        "departamento": body.get("dept") or body.get("departamento"),
        "direccion": body.get("address") or body.get("direccion"),
        "ciudad": body.get("city") or body.get("ciudad"),
        "barrio": body.get("barrio")
        or body.get("neighborhood")
        or body.get("neighborhood-input"),
        "codigo_postal": body.get("codigo_postal") or body.get("postal_code"),
    }

    sets = []
    params = []
    for col, val in fields.items():
        if val is None:
            continue
        sets.append(f"{col} = %s")
        params.append(str(val).strip())

    if not sets:
        return _json_error("No hay campos para actualizar")

    params.append(address_id)
    params.append(g.current_user_id)

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            sql = f"UPDATE direcciones SET {', '.join(sets)} WHERE id = %s AND usuario_id = %s"
            cur.execute(sql, tuple(params))
            if cur.rowcount == 0:
                conn.rollback()
                return _json_error("Dirección no encontrada", 404)
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True})


@bp.delete("/direcciones/<int:address_id>")
@login_required
def delete_address(address_id: int):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "DELETE FROM direcciones WHERE id = %s AND usuario_id = %s",
                (address_id, g.current_user_id),
            )
            if cur.rowcount == 0:
                conn.rollback()
                return _json_error("Dirección no encontrada", 404)
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True})
