"""
Cupones WinKey — Blueprint Flask

Endpoints:
  POST /api/cupones/validar      → valida un código e informa el descuento (en COP)
  POST /api/cupones/aplicar      → registra el uso del cupón al momento de pagar
  GET  /api/cupones/disponibles  → lista cupones activos que el usuario NO ha usado aún
  GET  /api/cupones/mis-usados   → historial de cupones ya usados por el usuario
"""

from datetime import datetime

from flask import Blueprint, g, jsonify, request

from auth_decorators import json_error, login_required
from db import get_conn

bp = Blueprint("cupones_api", __name__)


# ─── Helpers ────────────────────────────────────────────────────────────────

def _fmt_cop(valor: float) -> str:
    """Formatea un número como pesos colombianos: $1.234.567"""
    return f"${int(valor):,}".replace(",", ".")


def _calcular_descuento(cupon: dict, subtotal: float) -> float:
    """
    Calcula el monto de descuento en COP.
    - tipo='porcentaje': valor = 10  →  subtotal * 10 / 100
    - tipo='fijo':       valor = 20000 → min($20.000, subtotal)
    """
    if cupon["tipo"] == "porcentaje":
        return round(subtotal * float(cupon["valor"]) / 100)
    else:  # fijo
        return min(float(cupon["valor"]), subtotal)


def _get_cupon_activo(cur, codigo: str):
    """Busca cupón activo por código. Devuelve el row o None."""
    cur.execute(
        """
        SELECT id, codigo, descripcion, tipo, valor, minimo_compra,
               usos_maximos, usos_actuales, activo, expira_en
        FROM cupones
        WHERE codigo = %s AND activo = 1
        LIMIT 1
        """,
        (codigo.upper().strip(),),
    )
    return cur.fetchone()


def _ya_uso_cupon(cur, usuario_id: int, cupon_id: int) -> bool:
    """Retorna True si el usuario ya utilizó ese cupón."""
    cur.execute(
        "SELECT id FROM uso_cupones WHERE usuario_id = %s AND cupon_id = %s LIMIT 1",
        (usuario_id, cupon_id),
    )
    return cur.fetchone() is not None


def _validar_cupon_completo(cur, codigo: str, subtotal: float, usuario_id: int):
    """
    Valida todas las reglas del cupón. Retorna (cupon_row, descuento) o lanza ValueError.
    """
    cupon = _get_cupon_activo(cur, codigo)
    if not cupon:
        raise ValueError("El cupón no existe o está inactivo")

    # Verificar expiración
    if cupon["expira_en"] and datetime.now() > cupon["expira_en"]:
        raise ValueError("Este cupón ya expiró")

    # Verificar límite total de usos
    if cupon["usos_maximos"] is not None:
        if int(cupon["usos_actuales"]) >= int(cupon["usos_maximos"]):
            raise ValueError("Este cupón ya alcanzó su límite de usos")

    # Verificar si el usuario ya lo usó
    if _ya_uso_cupon(cur, usuario_id, cupon["id"]):
        raise ValueError("Ya usaste este cupón anteriormente")

    # Verificar mínimo de compra
    minimo = float(cupon["minimo_compra"] or 0)
    if subtotal < minimo:
        raise ValueError(
            f"Este cupón requiere un mínimo de {_fmt_cop(minimo)} en la compra"
        )

    descuento = _calcular_descuento(cupon, subtotal)
    return cupon, descuento


# ─── Rutas ──────────────────────────────────────────────────────────────────

@bp.post("/cupones/validar")
@login_required
def validar_cupon():
    """
    Valida el cupón y devuelve el descuento calculado en COP.
    Body JSON: { "codigo": "WINKEY10", "subtotal": 150000 }
    """
    body = request.get_json(silent=True) or {}
    codigo = (body.get("codigo") or "").strip().upper()
    try:
        subtotal = float(body.get("subtotal") or 0)
    except (TypeError, ValueError):
        return json_error("Subtotal inválido")

    if not codigo:
        return json_error("Indica un código de cupón")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            try:
                cupon, descuento = _validar_cupon_completo(cur, codigo, subtotal, g.current_user_id)
            except ValueError as exc:
                return json_error(str(exc), 400)

            total_con_descuento = max(0.0, subtotal - descuento)

            # Información de expiración para mostrar en el frontend
            expira_str = None
            es_limitado = cupon["expira_en"] is not None
            if es_limitado:
                expira_str = cupon["expira_en"].strftime("%d/%m/%Y")

            return jsonify(
                {
                    "ok": True,
                    "descuento": descuento,
                    "descuento_fmt": _fmt_cop(descuento),
                    "total_con_descuento": total_con_descuento,
                    "mensaje": cupon["descripcion"] or "Cupón aplicado correctamente",
                    "cupon": {
                        "id": cupon["id"],
                        "codigo": cupon["codigo"],
                        "tipo": cupon["tipo"],
                        "valor": float(cupon["valor"]),
                        "es_limitado": es_limitado,
                        "expira_en": expira_str,
                    },
                }
            )
    finally:
        conn.close()


@bp.post("/cupones/aplicar")
@login_required
def aplicar_cupon():
    """
    Marca el cupón como usado para este usuario. Llamar al confirmar el pago.
    Body JSON: { "codigo": "WINKEY10", "subtotal": 150000 }
    """
    body = request.get_json(silent=True) or {}
    codigo = (body.get("codigo") or "").strip().upper()
    try:
        subtotal = float(body.get("subtotal") or 0)
    except (TypeError, ValueError):
        return json_error("Subtotal inválido")

    if not codigo:
        return json_error("Indica el código del cupón")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            try:
                cupon, descuento = _validar_cupon_completo(cur, codigo, subtotal, g.current_user_id)
            except ValueError as exc:
                return json_error(str(exc), 400)

            # Registrar el uso por este usuario
            cur.execute(
                "INSERT INTO uso_cupones (usuario_id, cupon_id) VALUES (%s, %s)",
                (g.current_user_id, cupon["id"]),
            )
            # Incrementar el contador global de usos
            cur.execute(
                "UPDATE cupones SET usos_actuales = usos_actuales + 1 WHERE id = %s",
                (cupon["id"],),
            )
            conn.commit()

            return jsonify(
                {
                    "ok": True,
                    "descuento": descuento,
                    "descuento_fmt": _fmt_cop(descuento),
                    "mensaje": "Cupón aplicado y registrado correctamente",
                }
            )
    finally:
        conn.close()


@bp.get("/cupones/disponibles")
@login_required
def cupones_disponibles():
    """
    Lista los cupones activos que el usuario autenticado AÚN NO ha usado.
    """
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT c.codigo, c.descripcion, c.tipo, c.valor,
                       c.minimo_compra, c.usos_maximos, c.usos_actuales,
                       c.expira_en
                FROM cupones c
                WHERE c.activo = 1
                  AND (c.expira_en IS NULL OR c.expira_en > NOW())
                  AND (c.usos_maximos IS NULL OR c.usos_actuales < c.usos_maximos)
                  AND c.id NOT IN (
                      SELECT cupon_id FROM uso_cupones WHERE usuario_id = %s
                  )
                ORDER BY c.expira_en IS NULL, c.expira_en ASC, c.creado_en DESC
                """,
                (g.current_user_id,),
            )
            rows = cur.fetchall()
    finally:
        conn.close()

    def serializar(c):
        expira_str = c["expira_en"].strftime("%d/%m/%Y") if c["expira_en"] else None
        # Calcular descripción del descuento
        if c["tipo"] == "porcentaje":
            valor_str = f"{int(c['valor'])}%"
        else:
            valor_str = _fmt_cop(float(c["valor"]))

        minimo_str = _fmt_cop(float(c["minimo_compra"])) if float(c["minimo_compra"]) > 0 else None

        return {
            "codigo": c["codigo"],
            "descripcion": c["descripcion"] or "",
            "tipo": c["tipo"],
            "valor": float(c["valor"]),
            "valor_str": valor_str,
            "minimo_compra": float(c["minimo_compra"]),
            "minimo_str": minimo_str,
            "es_limitado": c["expira_en"] is not None,
            "expira_en": expira_str,
        }

    return jsonify({"ok": True, "cupones": [serializar(c) for c in rows]})


@bp.get("/cupones/mis-usados")
@login_required
def mis_cupones_usados():
    """
    Historial de cupones que el usuario ya utilizó.
    """
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT c.codigo, c.descripcion, c.tipo, c.valor,
                       c.minimo_compra, u.usado_en
                FROM uso_cupones u
                INNER JOIN cupones c ON c.id = u.cupon_id
                WHERE u.usuario_id = %s
                ORDER BY u.usado_en DESC
                """,
                (g.current_user_id,),
            )
            rows = cur.fetchall()
    finally:
        conn.close()

    def serializar_usado(c):
        if c["tipo"] == "porcentaje":
            valor_str = f"{int(c['valor'])}%"
        else:
            valor_str = _fmt_cop(float(c["valor"]))
        return {
            "codigo": c["codigo"],
            "descripcion": c["descripcion"] or "",
            "tipo": c["tipo"],
            "valor": float(c["valor"]),
            "valor_str": valor_str,
            "usado_en": c["usado_en"].strftime("%d/%m/%Y %H:%M") if c["usado_en"] else None,
        }

    return jsonify({"ok": True, "usados": [serializar_usado(c) for c in rows]})
