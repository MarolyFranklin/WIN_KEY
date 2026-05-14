from flask import Blueprint, g, jsonify, request
import json
from auth_decorators import login_required, json_error
from db import get_conn

bp = Blueprint("pedidos_api", __name__)

@bp.post("/pedidos")
@login_required
def crear_pedido():
    """
    Crea un pedido real, actualiza stock y sold en productos, y vacía el carrito.
    Espera JSON: { items: [...], total: 123, metodo_pago: '...', direccion: {...} }
    """
    body = request.get_json(silent=True) or {}
    items = body.get("items", [])
    total = body.get("total")
    metodo_pago = body.get("metodo_pago", "Tarjeta")
    direccion = body.get("direccion")

    if not items:
        return json_error("No hay productos en el pedido")
    if total is None:
        return json_error("Falta el total del pedido")

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            # 1. Crear el pedido
            cur.execute(
                """
                INSERT INTO pedidos (usuario_id, total, metodo_pago, direccion_envio)
                VALUES (%s, %s, %s, %s)
                """,
                (g.current_user_id, total, metodo_pago, json.dumps(direccion))
            )
            pedido_id = cur.lastrowid

            # 2. Procesar cada item
            for item in items:
                # El frontend envía el objeto item del carrito o similar
                # Estructura esperada: { product_id, cantidad, producto: { price } }
                p_id = item.get("product_id") or item.get("id")
                cant = int(item.get("cantidad", 1))
                opcion = item.get("opcion", "")
                
                # Obtener precio actual del producto (mejor que confiar en el frontend)
                cur.execute("SELECT price, stock FROM productos WHERE id = %s", (p_id,))
                prod_db = cur.fetchone()
                if not prod_db:
                    conn.rollback()
                    return json_error(f"Producto {p_id} no encontrado")
                
                if int(prod_db["stock"]) < cant:
                    conn.rollback()
                    return json_error(f"Stock insuficiente para {p_id}")

                precio = prod_db["price"]

                # Insertar en pedido_items
                cur.execute(
                    """
                    INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, opcion)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (pedido_id, p_id, cant, precio, opcion)
                )

                # 3. ACTUALIZAR STOCK Y VENDIDOS
                cur.execute(
                    """
                    UPDATE productos 
                    SET stock = stock - %s, sold = sold + %s 
                    WHERE id = %s
                    """,
                    (cant, cant, p_id)
                )

            # 4. Vaciar el carrito del usuario
            cur.execute("DELETE FROM carrito_items WHERE usuario_id = %s", (g.current_user_id,))

            conn.commit()
            return jsonify({"ok": True, "pedido_id": pedido_id, "message": "Pedido realizado con éxito"})

    except Exception as e:
        conn.rollback()
        return json_error(f"Error al procesar el pedido: {str(e)}", 500)
    finally:
        conn.close()

@bp.get("/pedidos")
@login_required
def listar_pedidos():
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, total, metodo_pago, estado, direccion_envio, creado_en 
                FROM pedidos WHERE usuario_id = %s ORDER BY creado_en DESC
                """,
                (g.current_user_id,)
            )
            rows = cur.fetchall()
            
            pedidos_list = []
            for r in rows:
                p_id = r["id"]
                # Cargar items de este pedido
                cur.execute(
                    """
                    SELECT i.*, p.name, p.main_img 
                    FROM pedido_items i
                    JOIN productos p ON p.id = i.producto_id
                    WHERE i.pedido_id = %s
                    """,
                    (p_id,)
                )
                items_rows = cur.fetchall()
                
                items = []
                for it in items_rows:
                    items.append({
                        "id": it["producto_id"],
                        "cantidad": it["cantidad"],
                        "precio": it["precio_unitario"],
                        "opcion": it["opcion"],
                        "producto": {
                            "name": it["name"],
                            "mainImg": it["main_img"]
                        }
                    })

                pedidos_list.append({
                    "id": f"WF-{p_id:05d}",
                    "db_id": p_id,
                    "total": r["total"],
                    "metodo_pago": r["metodo_pago"],
                    "estado": r["estado"],
                    "direccion": json.loads(r["direccion_envio"]) if r["direccion_envio"] else None,
                    "fecha": r["creado_en"].strftime("%d/%m/%Y"),
                    "timestamp": int(r["creado_en"].timestamp() * 1000),
                    "items": items
                })
            
            return jsonify({"ok": True, "pedidos": pedidos_list})
    finally:
        conn.close()
