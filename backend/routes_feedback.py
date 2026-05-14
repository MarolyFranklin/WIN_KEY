"""
API para reseñas y preguntas de productos.
Sustituye el uso de localStorage para persistir la opinión de los usuarios.
"""

from flask import Blueprint, g, jsonify, request
from auth_decorators import login_required, json_error
from db import get_conn
import pymysql

bp = Blueprint("feedback_api", __name__)

# --- RESEÑAS ---

@bp.get("/productos/<product_id>/resenas")
def listar_resenas(product_id):
    """Obtiene todas las reseñas de un producto."""
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            sql = """
                SELECT r.*, u.nombre as usuario_nombre, u.avatar as usuario_avatar 
                FROM resenas r
                JOIN usuarios u ON r.usuario_id = u.id
                WHERE r.producto_id = %s
                ORDER BY r.creado_en DESC
            """
            cur.execute(sql, (product_id,))
            rows = cur.fetchall()
            
            # Formatear fechas y anonimato
            for r in rows:
                r['creado_en'] = r['creado_en'].strftime('%d/%m/%Y')
                if r.get('es_anonimo'):
                    r['usuario_nombre'] = "Anónimo"
                    r['usuario_avatar'] = "../assets/img/perfil.jpg"
                
            return jsonify({"ok": True, "resenas": rows})
    except Exception as e:
        return json_error(str(e), 500)
    finally:
        conn.close()

@bp.post("/productos/<product_id>/resenas")
@login_required
def crear_resena(product_id):
    """Crea una nueva reseña (requiere estar logueado)."""
    data = request.get_json() or {}
    puntuacion = data.get("puntuacion", 5)
    titulo = data.get("titulo", "").strip()
    contenido = data.get("contenido", "").strip()
    es_anonimo = 1 if data.get("es_anonimo") else 0
    imagen_url = data.get("imagen_url") # Opcional

    if not titulo or not contenido:
        return json_error("Título y contenido son obligatorios", 400)

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            sql = """
                INSERT INTO resenas (producto_id, usuario_id, puntuacion, titulo, contenido, imagen_url, es_anonimo)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """
            cur.execute(sql, (product_id, g.current_user_id, puntuacion, titulo, contenido, imagen_url, es_anonimo))
            conn.commit()
            return jsonify({"ok": True, "msg": "Reseña publicada con éxito"})
    except Exception as e:
        conn.rollback()
        return json_error(str(e), 500)
    finally:
        conn.close()

# --- PREGUNTAS ---

@bp.get("/productos/<product_id>/preguntas")
def listar_preguntas(product_id):
    """Obtiene todas las preguntas de un producto con sus respuestas."""
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            # 1. Obtener preguntas
            sql_p = """
                SELECT p.*, u.nombre as usuario_nombre
                FROM preguntas p
                JOIN usuarios u ON p.usuario_id = u.id
                WHERE p.producto_id = %s
                ORDER BY p.creado_en DESC
            """
            cur.execute(sql_p, (product_id,))
            preguntas = cur.fetchall()
            
            if not preguntas:
                return jsonify({"ok": True, "preguntas": []})

            # 2. Obtener todas las respuestas para estas preguntas
            ids = [p['id'] for p in preguntas]
            format_strings = ','.join(['%s'] * len(ids))
            sql_r = f"""
                SELECT r.*, u.nombre as usuario_nombre
                FROM respuestas_preguntas r
                JOIN usuarios u ON r.usuario_id = u.id
                WHERE r.pregunta_id IN ({format_strings})
                ORDER BY r.creado_en ASC
            """
            cur.execute(sql_r, tuple(ids))
            respuestas = cur.fetchall()
            
            # 3. Agrupar respuestas por pregunta
            for p in preguntas:
                p['creado_en'] = p['creado_en'].strftime('%d/%m/%Y')
                p['respuestas'] = [r for r in respuestas if r['pregunta_id'] == p['id']]
                for r in p['respuestas']:
                    r['creado_en'] = r['creado_en'].strftime('%d/%m/%Y')
                
            return jsonify({"ok": True, "preguntas": preguntas})
    except Exception as e:
        return json_error(str(e), 500)
    finally:
        conn.close()

@bp.post("/preguntas/<pregunta_id>/respuestas")
@login_required
def crear_respuesta(pregunta_id):
    """Permite que un usuario responda a una pregunta existente."""
    data = request.get_json() or {}
    contenido = data.get("respuesta", "").strip()

    if not contenido:
        return json_error("La respuesta no puede estar vacía", 400)

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            # Opcional: verificar que la pregunta existe
            cur.execute("SELECT id FROM preguntas WHERE id = %s", (pregunta_id,))
            if not cur.fetchone():
                return json_error("La pregunta no existe", 404)

            sql = "INSERT INTO respuestas_preguntas (pregunta_id, usuario_id, respuesta) VALUES (%s, %s, %s)"
            cur.execute(sql, (pregunta_id, g.current_user_id, contenido))
            conn.commit()
            return jsonify({"ok": True, "msg": "Respuesta publicada"})
    except Exception as e:
        conn.rollback()
        return json_error(str(e), 500)
    finally:
        conn.close()

@bp.post("/productos/<product_id>/preguntas")
@login_required
def crear_pregunta(product_id):
    """Crea una nueva pregunta (requiere estar logueado)."""
    data = request.get_json() or {}
    pregunta = data.get("pregunta", "").strip()

    if not pregunta:
        return json_error("La pregunta no puede estar vacía", 400)

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            sql = "INSERT INTO preguntas (producto_id, usuario_id, pregunta) VALUES (%s, %s, %s)"
            cur.execute(sql, (product_id, g.current_user_id, pregunta))
            conn.commit()
            return jsonify({"ok": True, "msg": "Pregunta enviada"})
    except Exception as e:
        conn.rollback()
        return json_error(str(e), 500)
    finally:
        conn.close()
