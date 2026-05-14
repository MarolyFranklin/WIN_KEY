"""
Carrito por usuario autenticado (JWT en Authorization: Bearer). Tabla carrito_items en MySQL.

- GET    /api/carrito           → listar líneas (carrito/carrito.js → fetchCarrito).
- POST   /api/carrito           → añadir o sumar cantidad (assets/js/winkey-api.js → winkeyAddToCart).
- PUT    /api/carrito/<line_id> → cambiar cantidad de una línea.
- DELETE /api/carrito/<line_id> → eliminar una línea.
- DELETE /api/carrito           → vaciar carrito (winkeyClearCart).
"""

from flask import Blueprint, g, jsonify, request

from auth_decorators import json_error, login_required
from db import get_conn
from productos_utils import row_to_product_dict

bp = Blueprint("carrito_api", __name__)


def _get_product_or_404(cur, producto_id: str):
    cur.execute("SELECT * FROM productos WHERE id = %s LIMIT 1", (producto_id,))
    return cur.fetchone()


@bp.get("/carrito")
@login_required
def ver_carrito():
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT c.id AS line_id, c.producto_id, c.cantidad, c.opcion,
                       p.id, p.name, p.brand, p.price, p.old_price, p.discount, p.rating,
                       p.sold, p.stock, p.main_img, p.thumbnails, p.bullets, p.options, p.category
                FROM carrito_items c
                INNER JOIN productos p ON p.id = c.producto_id
                WHERE c.usuario_id = %s
                ORDER BY c.id ASC
                """,
                (g.current_user_id,),
            )
            rows = cur.fetchall()
    finally:
        conn.close()

    _prod_keys = (
        "id",
        "name",
        "brand",
        "price",
        "old_price",
        "discount",
        "rating",
        "sold",
        "stock",
        "main_img",
        "thumbnails",
        "bullets",
        "options",
        "category",
    )

    items = []
    total = 0
    for r in rows:
        precio = int(r["price"])
        cant = int(r["cantidad"])
        sub = precio * cant
        total += sub
        prod = {k: r[k] for k in _prod_keys}
        base = row_to_product_dict(prod, include_long_text=False)
        items.append(
            {
                "line_id": r["line_id"],
                "product_id": r["producto_id"],
                "cantidad": cant,
                "opcion": r["opcion"] or "",
                "subtotal": sub,
                "producto": base,
            }
        )

    return jsonify({"ok": True, "items": items, "total": total, "lineas": len(items)})


@bp.post("/carrito")
@login_required
def agregar_al_carrito():
    body = request.get_json(silent=True) or {}
    product_id = (body.get("product_id") or body.get("id") or "").strip()
    try:
        cantidad = int(body.get("cantidad") or body.get("quantity") or 1)
    except (TypeError, ValueError):
        return json_error("Cantidad inválida")
    if cantidad < 1:
        return json_error("La cantidad debe ser al menos 1")
    opcion = (body.get("opcion") or body.get("option") or "").strip()

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            p = _get_product_or_404(cur, product_id)
            if not p:
                return json_error("Producto no encontrado", 404)
            if cantidad > int(p["stock"]):
                return json_error(f"Stock insuficiente (disponible: {p['stock']})")

            if not opcion and p.get("options"):
                import json
                try:
                    opts = json.loads(p["options"]) if isinstance(p["options"], str) else p["options"]
                    if opts and isinstance(opts, list) and len(opts) > 0:
                        opcion = str(opts[0]).strip()
                except Exception:
                    pass

            cur.execute(
                """
                SELECT id, cantidad FROM carrito_items
                WHERE usuario_id = %s AND producto_id = %s AND opcion = %s
                LIMIT 1
                """,
                (g.current_user_id, product_id, opcion),
            )
            existing = cur.fetchone()

            if existing:
                nueva = int(existing["cantidad"]) + cantidad
                if nueva > int(p["stock"]):
                    return json_error(f"Stock insuficiente (disponible: {p['stock']})")
                cur.execute(
                    "UPDATE carrito_items SET cantidad = %s WHERE id = %s",
                    (nueva, existing["id"]),
                )
            else:
                cur.execute(
                    """
                    INSERT INTO carrito_items (usuario_id, producto_id, cantidad, opcion)
                    VALUES (%s, %s, %s, %s)
                    """,
                    (g.current_user_id, product_id, cantidad, opcion),
                )
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True, "message": "Producto añadido al carrito"})


@bp.put("/carrito/<int:line_id>")
@login_required
def actualizar_linea(line_id: int):
    body = request.get_json(silent=True) or {}
    try:
        cantidad = int(body.get("cantidad") or body.get("quantity"))
    except (TypeError, ValueError):
        return json_error("Indica cantidad (entero)")

    if cantidad < 1:
        return json_error("La cantidad debe ser al menos 1")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT c.id, c.producto_id, p.stock
                FROM carrito_items c
                INNER JOIN productos p ON p.id = c.producto_id
                WHERE c.id = %s AND c.usuario_id = %s
                LIMIT 1
                """,
                (line_id, g.current_user_id),
            )
            row = cur.fetchone()
            if not row:
                return json_error("Línea no encontrada", 404)
            if cantidad > int(row["stock"]):
                return json_error(f"Stock insuficiente (disponible: {row['stock']})")

            cur.execute(
                "UPDATE carrito_items SET cantidad = %s WHERE id = %s AND usuario_id = %s",
                (cantidad, line_id, g.current_user_id),
            )
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True})


@bp.delete("/carrito/<int:line_id>")
@login_required
def eliminar_linea(line_id: int):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "DELETE FROM carrito_items WHERE id = %s AND usuario_id = %s",
                (line_id, g.current_user_id),
            )
            if cur.rowcount == 0:
                conn.rollback()
                return json_error("Línea no encontrada", 404)
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True})


@bp.delete("/carrito")
@login_required
def vaciar_carrito():
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM carrito_items WHERE usuario_id = %s", (g.current_user_id,))
            conn.commit()
    finally:
        conn.close()

    return jsonify({"ok": True, "message": "Carrito vaciado"})
