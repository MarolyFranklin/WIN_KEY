# API WinKey (Flask + MySQL)

Backend sencillo para registro, login (JWT), perfil y direcciones. Los nombres de campos en JSON están pensados para coincidir con `usuario/perfil.html`, `usuario/direcciones.html` y con lo que hoy guarda el front en `localStorage` (`name` además de `nombre`).

El login y registro en `auth/` llaman a esta API y guardan en MySQL. Otras pantallas (perfil, direcciones) pueden seguir usando solo `localStorage` hasta que las conectes igual.

## Requisitos

- Python 3.9 o superior
- MySQL 8 (o compatible) con usuario/clave configurados

## 1. Crear la base de datos

1. Abre MySQL Workbench, phpMyAdmin o la consola de MySQL.
2. Ejecuta el archivo `migrations/schema.sql` completo (crea `winkey_db` y las tablas `usuarios` y `direcciones`). El resto de scripts `.sql` del catálogo están en `migrations/` por orden de nombre.

## 2. Configurar variables de entorno

```text
cd backend
copy .env.example .env
```

**XAMPP:** MySQL casi siempre usa puerto **3306**, usuario **root** y **sin contraseña**. En `.env` deja `MYSQL_PASSWORD=` vacío (nada después del `=`). Si copiaste un ejemplo antiguo con `MYSQL_PASSWORD=tu_clave_mysql`, MySQL rechaza la conexión y **no se guardará ningún usuario** aunque phpMyAdmin te funcione con otra contraseña.

Prueba de conexión desde el navegador o Postman: `GET http://127.0.0.1:5000/api/health/mysql` → debe devolver `"mysql": true`. Si ves `503` y un `hint`, corrige `.env` o inicia MySQL en el panel de XAMPP.

### Foto de perfil (cámara en Mi perfil)

Las imágenes se guardan en la carpeta `backend/uploads/` y la URL pública queda en MySQL (`usuarios.avatar`). El servidor expone `GET http://127.0.0.1:5000/uploads/<archivo>`. Si tu tabla `usuarios` se creó con una columna `avatar` muy corta, ejecuta `migrations/migrate_avatar_column.sql` en phpMyAdmin.

## 3. Instalar dependencias y arrancar

```text
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Por defecto la API queda en `http://127.0.0.1:5000`.

- Comprobación rápida: `GET http://127.0.0.1:5000/health`

### Login social simulado (auth)

Los iconos en `auth/auth.html` abren un modal (lógica en `auth/script.js`) y envían `POST` a `/api/auth/google`, `/auth/facebook`, `/auth/apple` con `{ "nombre", "email" }`, o a `/api/auth/x` con `{ "nombre", "username" }`. No hay OAuth real: el backend crea el usuario si no existe y devuelve el mismo `token` que el login normal.

### Login desde el sitio web

El archivo `assets/js/api-config.js` define `WINKEY_API_BASE` (por defecto `http://127.0.0.1:5000/api`). La página `auth/auth.html` usa esa URL para registrarse e iniciar sesión contra MySQL.

1. MySQL debe tener creada la base con `migrations/schema.sql` y el `.env` del backend bien configurado.
2. Arranca la API: `python app.py` en la carpeta `backend`.
3. Abre el sitio con un servidor local (por ejemplo **Live Server** en VS Code). Abrir los HTML directamente como `file://` a veces bloquea las peticiones al API; si falla, usa Live Server o sirve los estáticos con Flask.

**Importante:** el usuario demo `derek@fet.edu.co` ya no está “quemado” en el código. Debes **registrarte** desde “Crear cuenta” (se guarda en la base) y luego entrar con ese correo y contraseña.

## Rutas (todas bajo `/api`)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Registro |
| POST | `/api/auth/login` | No | Login → devuelve `token` |
| POST | `/api/auth/google` | No | Login social simulado (`nombre`, `email`) |
| POST | `/api/auth/facebook` | No | Igual |
| POST | `/api/auth/apple` | No | Igual |
| POST | `/api/auth/x` | No | `nombre`, `username` (correo interno simulado) |
| GET | `/api/me` | Bearer | Perfil del usuario logueado |
| PUT | `/api/me` | Bearer | Actualizar perfil |
| GET | `/api/direcciones` | Bearer | Listar direcciones |
| POST | `/api/direcciones` | Bearer | Crear dirección |
| PUT | `/api/direcciones/<id>` | Bearer | Editar |
| DELETE | `/api/direcciones/<id>` | Bearer | Eliminar |

Cabecera de autenticación:

```http
Authorization: Bearer <token_que_devolvió_login_o_register>
```

## Ejemplos para Postman

**Registrar**

- Método: `POST`
- URL: `http://127.0.0.1:5000/api/auth/register`
- Body → raw → JSON:

```json
{
  "nombre": "Ana Gamer",
  "email": "ana@ejemplo.com",
  "password": "secreto123",
  "confirm_password": "secreto123"
}
```

**Login**

- `POST` `http://127.0.0.1:5000/api/auth/login`

```json
{
  "email": "ana@ejemplo.com",
  "password": "secreto123"
}
```

Respuesta típica: `{ "ok": true, "token": "....", "user_id": 1 }`. Copia el `token`.

**Ver perfil**

- `GET` `http://127.0.0.1:5000/api/me`
- Headers: `Authorization: Bearer <token>`

**Editar perfil** (mismos nombres que los `id` del formulario de perfil)

- `PUT` `http://127.0.0.1:5000/api/me`

```json
{
  "nombre": "Ana Gamer",
  "email": "ana@ejemplo.com",
  "telefono": "3001234567",
  "genero": "femenino"
}
```

**Cambiar contraseña** (requiere token; cuerpo JSON)

- `PUT` `http://127.0.0.1:5000/api/me/password`

```json
{
  "current_password": "claveVieja",
  "new_password": "claveNueva123",
  "confirm_password": "claveNueva123"
}
```

**Crear dirección** (JSON: `dept`, `address`, `city`, `barrio`, opcional `codigo_postal`; el país se guarda como **Colombia**)

- `POST` `http://127.0.0.1:5000/api/direcciones`

```json
{
  "country": "Colombia",
  "dept": "Huila",
  "address": "Calle 12b #32-62",
  "city": "Neiva",
  "barrio": "Catleyas",
  "codigo_postal": "410020"
}
```

Si tu tabla `direcciones` es antigua, ejecuta en MySQL el script **`actualizar_tabla_direcciones.sql`** (añade `codigo_postal` si falta y amplía columnas).

**Listar / editar / borrar**

- `GET http://127.0.0.1:5000/api/direcciones`
- `PUT http://127.0.0.1:5000/api/direcciones/1` con JSON parcial (solo los campos que cambien).
- `DELETE http://127.0.0.1:5000/api/direcciones/1`

## JWT (idea rápida)

1. Al hacer login, el servidor comprueba email y contraseña.
2. Si son correctos, genera un JWT: un texto codificado que lleva dentro el `user_id` y una fecha de caducidad, firmado con `JWT_SECRET`.
3. El cliente guarda ese token y lo manda en cada petición protegida.
4. El servidor verifica la firma; si es válida, confía en el `user_id` del token.

## Archivos del proyecto

- `app.py` — crea la app Flask y arranca el servidor.
- `config.py` — lee `.env` (host MySQL, secreto JWT, etc.).
- `db.py` — conexión PyMySQL.
- `auth_utils.py` — bcrypt + JWT.
- `routes.py` — todos los endpoints.
- `migrations/` — scripts SQL (esquema, productos, migraciones puntuales).
