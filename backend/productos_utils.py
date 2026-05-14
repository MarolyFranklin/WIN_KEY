"""
Convierte filas de MySQL (tabla productos) al JSON que usa el frontend (productsData).
"""

import json
from typing import Any, Dict, List, Optional


def _maybe_json(val: Any) -> Any:
    if val is None:
        return None
    if isinstance(val, (list, dict)):
        return val
    if isinstance(val, str):
        try:
            return json.loads(val)
        except json.JSONDecodeError:
            return val
    return val


def _normalize_img_path(val: Optional[str]) -> str:
    """Rutas con /prod- (versión antigua del seed) o barras invertidas de Windows."""
    if not val:
        return ""
    s = str(val).replace("\\", "/")
    s = s.replace("/prod-", "/")
    
    # Mapeo de nombres antiguos a nuevos (para limpiar 404s en consola)
    replacements = {
        "AJAZZ AK820.png": "ak820.png",
        "Aful Performe 5+2.png": "performer.png",
        "bloddy a60.png": "a60.png",
        "Asus Strix OLED.png": "strix.png"
    }
    
    for old, new in replacements.items():
        if old in s:
            s = s.replace(old, new)
            
    return s


def row_to_product_dict(row: Dict[str, Any], include_long_text: bool = True) -> Dict[str, Any]:
    """Una fila DictCursor -> objeto compatible con productsData.
    include_long_text=False omite textos largos del acordeón (listados / catálogo en JSON más liviano).
    """
    main = _normalize_img_path(row.get("main_img"))
    thumbs_raw = _maybe_json(row.get("thumbnails")) or []
    if isinstance(thumbs_raw, list):
        thumbs = [_normalize_img_path(x) if isinstance(x, str) else x for x in thumbs_raw]
    else:
        thumbs = []

    out: Dict[str, Any] = {
        "id": row["id"],
        "name": row["name"],
        "brand": row["brand"],
        "price": int(row["price"]),
        "rating": float(row["rating"]),
        "sold": int(row["sold"]),
        "stock": int(row["stock"]),
        "mainImg": main,
        "thumbnails": thumbs,
        "bullets": _maybe_json(row["bullets"]) or [],
        "options": _maybe_json(row["options"]) or [],
        "category": row["category"],
    }
    if row.get("old_price") is not None:
        out["oldPrice"] = int(row["old_price"])
    if row.get("discount"):
        out["discount"] = row["discount"]

    if include_long_text:
        out["textoCaracteristicas"] = (row.get("texto_caracteristicas") or "").strip()
        out["textoDiseno"] = (row.get("texto_diseno") or "").strip()
        out["textoPaquete"] = (row.get("texto_paquete") or "").strip()
        out["textoSoftware"] = (row.get("texto_software") or "").strip()

    return out


def rows_to_list(rows: List[Dict[str, Any]], include_long_text: bool = True) -> List[Dict[str, Any]]:
    return [row_to_product_dict(r, include_long_text=include_long_text) for r in rows]
