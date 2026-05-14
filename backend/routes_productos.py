"""
API REST de productos: listado con filtros, detalle y búsqueda por texto (nombre, marca, categoría, opciones).
El JSON devuelto coincide con la forma de assets/js/productsData.js para integración futura.
"""

from typing import Any, List, Optional, Tuple

from flask import Blueprint, jsonify, request

from auth_decorators import json_error
from db import get_conn
from productos_utils import row_to_product_dict, rows_to_list

bp = Blueprint("productos_api", __name__)

#Metodo para obtener las categorias de la consulta
def _categories_from_request() -> List[str]:
    raw = request.args.getlist("cat") or request.args.getlist("categoria")
    if not raw and request.args.get("categoria"):
        raw = [request.args.get("categoria")]
    out = []
    for x in raw:
        if not x:
            continue
        for part in str(x).split(","):
            p = part.strip()
            if p:
                out.append(p)
    return out


def _normalize_brand_filter(s: str) -> str:
    """Alinea ?brand=cooler-master con la columna brand 'Cooler Master' en la BD."""
    t = str(s).strip().lower().replace("-", " ").replace("_", " ")
    return " ".join(t.split())


def _brands_from_request() -> List[str]:
    raw = request.args.getlist("brand") or request.args.getlist("marca")
    if not raw and request.args.get("marca"):
        raw = [request.args.get("marca")]
    out = []
    for x in raw:
        if not x:
            continue
        for part in str(x).split(","):
            p = part.strip()
            if p:
                out.append(_normalize_brand_filter(p))
    return out


def _option_tokens_from_request(param: str) -> List[str]:
    """Parámetros repetibles tipo color=negro&color=morado (también admite coma)."""
    out: List[str] = []
    for x in request.args.getlist(param):
        if not x:
            continue
        for part in str(x).split(","):
            p = part.strip()
            if p:
                out.append(p)
    return out


def _color_alias_patterns(token: str) -> List[str]:
    key = token.strip().lower()
    aliases = {
        "negro": ["negro", "black"],
        "blanco": ["blanco", "white"],
        "rojo": ["rojo", "red"],
        "rosa": ["rosa", "pink", "multicolor", "rgb"],
        "verde": ["verde", "green"],
        "morado": ["morado", "púrpura", "purple", "purpura", "multicolor", "rgb"],
        "cian": ["cian", "cyan", "cream", "ice", "hielo"],
        "azul": ["azul", "blue", "multicolor", "rgb"],
    }
    return aliases.get(key, [key])


def _fmt_alias_patterns(token: str) -> List[str]:
    """Tokens del sidebar (data-fmt) → subcadenas en options / name."""
    key = token.strip().lower()
    aliases = {
        "60": ["60%"],
        "75": ["75%"],
        "tkl": ["tkl"],
        "full": ["full", "100%"],
        "iem": ["iem", "zs10", "in-ear"],
        "over-ear": ["over-ear", "over ear"],
        "24": ['24"', "24"],
        "27": ['27"', "27"],
        "32": ['32"', "32"],
        "mini": ["mini"],
        "ligero": ["ligero", "59 g", "59g", "light", "ultraligero"],
        "ergo": ["ergo", "ergonomic", "ergonómico"],
    }
    return aliases.get(key, [key])


def _sql_options_or_name_like(patterns: List[str]) -> Tuple[str, List[Any]]:
    """(options JSON o name) contiene alguno de los patrones (OR)."""
    if not patterns:
        return "", []
    inner: List[str] = []
    params: List[Any] = []
    for pat in patterns:
        like = f"%{pat.lower()}%"
        inner.append("(LOWER(CAST(options AS CHAR)) LIKE %s OR LOWER(name) LIKE %s)")
        params.extend([like, like])
    return "(" + " OR ".join(inner) + ")", params


def _build_color_filter_sql(colors: List[str]) -> Tuple[str, List[Any]]:
    if not colors:
        return "", []
    blocks: List[str] = []
    params: List[Any] = []
    for c in colors:
        pats = _color_alias_patterns(c)
        sql, pr = _sql_options_or_name_like(pats)
        blocks.append(sql)
        params.extend(pr)
    return "(" + " OR ".join(blocks) + ")", params


def _build_fmt_filter_sql(fmts: List[str]) -> Tuple[str, List[Any]]:
    if not fmts:
        return "", []
    blocks: List[str] = []
    params: List[Any] = []
    for f in fmts:
        pats = _fmt_alias_patterns(f)
        sql, pr = _sql_options_or_name_like(pats)
        blocks.append(sql)
        params.extend(pr)
    return "(" + " OR ".join(blocks) + ")", params


def _int_param(*names: str, default: Optional[int] = None) -> Optional[int]:
    for n in names:
        v = request.args.get(n)
        if v is not None and str(v).strip() != "":
            try:
                return int(v)
            except ValueError:
                return None
    return default


def _sort_order() -> str:
    s = (request.args.get("sort") or request.args.get("orden") or "relevance").strip().lower()
    if s in ("price-low", "price_low", "precio-asc"):
        return "price_asc"
    if s in ("price-high", "price_high", "precio-desc"):
        return "price_desc"
    return "relevance"

#Metodo para construir la consulta SQL con los filtros
def _sql_list_filters(
    categorias: List[str],
    marcas: List[str],
    precio_min: int | None,
    precio_max: int | None,
    q: str | None,
    colors: List[str],
    fmts: List[str],
) -> Tuple[str, List[Any]]:
    """
    Devuelve fragmento WHERE (sin la palabra WHERE) y parámetros.

    Consumido por GET /api/productos y GET /api/productos/buscar. El front (productos/filtros.js)
    envía estos criterios en la query string: cat, brand, precio_min/max, sort, q, color, fmt.
    """
    parts: List[str] = ["1=1"]
    params: List[Any] = []

    if categorias:
        ph = ",".join(["%s"] * len(categorias))
        parts.append(f"category IN ({ph})")
        params.extend(categorias)

    if marcas:
        ph = ",".join(["%s"] * len(marcas))
        parts.append(f"LOWER(TRIM(brand)) IN ({ph})")
        params.extend(marcas)

    if precio_min is not None:
        parts.append("price >= %s")
        params.append(precio_min)

    if precio_max is not None:
        parts.append("price <= %s")
        params.append(precio_max)

    if q:
        ql = f"%{q.strip().lower()}%"
        parts.append(
            "("
            "LOWER(name) LIKE %s OR "
            "LOWER(TRIM(brand)) LIKE %s OR "
            "LOWER(TRIM(category)) LIKE %s OR "
            "LOWER(CAST(options AS CHAR)) LIKE %s"
            ")"
        )
        params.extend([ql, ql, ql, ql])

    if colors:
        csql, cparams = _build_color_filter_sql(colors)
        parts.append(csql)
        params.extend(cparams)

    if fmts:
        fsql, fparams = _build_fmt_filter_sql(fmts)
        parts.append(fsql)
        params.extend(fparams)

    return " AND ".join(parts), params


def _order_by_clause(sort_mode: str) -> str:
    if sort_mode == "price_asc":
        return "ORDER BY price ASC, name ASC"
    if sort_mode == "price_desc":
        return "ORDER BY price DESC, name ASC"
    return "ORDER BY name ASC"


#Ruta de api para listar los productos y definir metodo GET.
@bp.get("/productos")
def listar_productos():
    """
    Listado principal del catálogo web: une sidebar, precio, orden, chips de color/fmt y barra de búsqueda.

    Lista productos con filtros opcionales (mismos conceptos que el sidebar del catálogo):
    - cat / categoria: categoría (repetible o separada por comas)
    - brand / marca: marca en minúsculas (repetible)
    - precio_min, precio_max (también priceMin, priceMax)
    - sort / orden: relevance | price-low | price-high
    - q: texto (búsqueda parcial en nombre, marca, categoría y opciones/colores)
    - color: token repetible (negro, blanco, rojo, …) — coincide con opciones/nombre
    - fmt: token repetible (tkl, 27, mini, …) — tallas/formato en opciones o nombre
    """
    categorias = _categories_from_request()
    marcas = _brands_from_request()
    precio_min = _int_param("precio_min", "priceMin", "min_price")
    precio_max = _int_param("precio_max", "priceMax", "max_price")
    q = (request.args.get("q") or "").strip() or None
    colors = _option_tokens_from_request("color")
    fmts = _option_tokens_from_request("fmt")

    where_sql, params = _sql_list_filters(categorias, marcas, precio_min, precio_max, q, colors, fmts)
    order_sql = _order_by_clause(_sort_order())

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            sql = f"SELECT * FROM productos WHERE {where_sql} {order_sql}"
            cur.execute(sql, tuple(params))
            rows = cur.fetchall()
    finally:
        conn.close()

    #Convierte a lista de diccionarios
    productos = rows_to_list(rows, include_long_text=False)
    return jsonify({"ok": True, "count": len(productos), "productos": productos})


@bp.get("/productos/buscar")
def buscar_productos():
    """Alternativa solo-búsqueda: exige ?q=; aplica el mismo filtro de texto que listar_productos vía _sql_list_filters."""
    q = (request.args.get("q") or "").strip()
    if not q:
        return json_error("Indica el parámetro de búsqueda: ?q=texto", 400)

    where_sql, params = _sql_list_filters([], [], None, None, q, [], [])
    order_sql = _order_by_clause(_sort_order())

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(f"SELECT * FROM productos WHERE {where_sql} {order_sql}", tuple(params))
            rows = cur.fetchall()
    finally:
        conn.close()

    productos = rows_to_list(rows, include_long_text=False)
    return jsonify({"ok": True, "count": len(productos), "q": q, "productos": productos})


@bp.get("/productos/<product_id>")
def detalle_producto(product_id: str):
    """Ficha de producto para detalle-producto.html (una fila por id)."""
    pid = (product_id or "").strip()
    if not pid:
        return json_error("ID inválido", 400)

    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM productos WHERE id = %s LIMIT 1", (pid,))
            row = cur.fetchone()
    finally:
        conn.close()

    if not row:
        return json_error("Producto no encontrado", 404)

    return jsonify({"ok": True, "producto": row_to_product_dict(row, include_long_text=True)})
