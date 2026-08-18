# api-express

API REST con Express y PostgreSQL sobre la base de datos de ejemplo **Sakila**

## Base de datos

Este proyecto usa **PostgreSQL** cargado con la base de datos de ejemplo **Sakila** (una tienda de alquiler de películas). Sakila trae muchas tablas, pero esta API solo lee y escribe en tres:

### `film`

Catálogo de películas. Se usa para el listado y la búsqueda por ID. La tabla real tiene más columnas; estas son las que lee el proyecto (ver `src/models/film.entity.js`).

| Columna | Tipo | Descripción |
|---|---|---|
| `film_id` | `integer` | Identificador único de la película |
| `title` | `varchar(255)` | Título |
| `description` | `text` | Sinopsis |
| `release_year` | `year` | Año de estreno |
| `language_id` | `integer` | Referencia al idioma (tabla `language`) |
| `rental_duration` | `smallint` | Días de alquiler por defecto |
| `rental_rate` | `numeric(4,2)` | Costo del alquiler |
| `length` | `smallint` | Duración en minutos |
| `rating` | `mpaa_rating` | Clasificación (G, PG, PG-13, R, NC-17) |

### `actor`

Actores. CRUD completo (listar, obtener por ID, crear, actualizar, eliminar).

| Columna | Tipo | Descripción |
|---|---|---|
| `actor_id` | `integer` | Identificador único del actor |
| `first_name` | `varchar(45)` | Nombre |
| `last_name` | `varchar(45)` | Apellido |

### `staff`

Empleados de la tienda. Aquí se guardan las cuentas usadas para registrarse e iniciar sesión. La tabla real tiene más columnas; estas son las que usa el proyecto (ver `src/services/auth.service.js` y `src/models/user.entity.js`).

| Columna | Tipo | Descripción |
|---|---|---|
| `staff_id` | `integer` | Identificador único |
| `first_name` | `varchar(45)` | Nombre (se completa con un valor fijo al registrar) |
| `last_name` | `varchar(45)` | Apellido (se completa con un valor fijo al registrar) |
| `address_id` | `integer` | Referencia a la dirección (se completa con un valor fijo al registrar) |
| `store_id` | `integer` | Referencia a la tienda (se completa con un valor fijo al registrar) |
| `username` | `varchar(16)` | Usuario para login |
| `password` | `varchar(255)`¹ | Contraseña (hash de bcrypt) |

¹ En el dump original de Sakila esta columna es `varchar(40)`, insuficiente para un hash de bcrypt (60 caracteres). Por eso se amplía a 255 en `sql/03-fix.sql` (ver siguiente sección).

## Estructura del proyecto

```
api-express/
├── sql/                     # Scripts SQL para crear y poblar la BD (Sakila)
└── src/
    ├── app.js                 # Configuración de Express (middlewares y rutas)
    ├── server.js               # Punto de entrada: levanta el servidor y Swagger
    ├── config/                 # Configuración inicial (conexión a BD, Swagger)
    ├── routes/                 # Endpoints HTTP (films, auth)
    ├── services/                # Lógica de negocio y acceso a datos
    ├── models/                  # Entidades (mapeo de filas de la BD a objetos)
    ├── dto/                     # Objetos de transferencia (qué se expone al cliente)
    ├── middlewares/              # Middlewares (autenticación JWT)
    └── tests/                   # Tests con Jest + Supertest
```

## Requisitos

- Node.js 18+
- Una instancia de PostgreSQL (local o remota)

## Puesta en marcha

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Crear una base de datos vacía y cargar Sakila en ella. Hay que correr, **en orden**, los 3 scripts de la carpeta `sql/`:
   - `01-schema.sql`: crea las tablas de Sakila.
   - `02-data.sql`: carga los datos de ejemplo.
   - `03-fix.sql`: amplía la columna `staff.password` para que entre un hash de bcrypt.

   Podés hacerlo con cualquier cliente de PostgreSQL: la terminal (`psql`), una herramienta gráfica (pgAdmin, DBeaver, TablePlus, la extensión de PostgreSQL de tu editor, etc.). Por ejemplo, con `psql` (el mismo comando sirve en Windows, macOS y Linux):

   ```bash
   createdb sakila
   psql -d sakila -f sql/01-schema.sql
   psql -d sakila -f sql/02-data.sql
   psql -d sakila -f sql/03-fix.sql
   ```

3. Copiar las variables de entorno (si `.env` no existe todavía) y ajustarlas según tu instancia de Postgres:

   ```bash
   # macOS / Linux
   cp .env.example .env
   ```

   ```powershell
   # Windows (cmd o PowerShell)
   copy .env.example .env
   ```

4. Iniciar el servidor:

   ```bash
   npm run dev   # con recarga automática
   # o
   npm start
   ```

5. Abrir la documentación interactiva (Swagger) en [http://localhost:3000/api-docs](http://localhost:3000/api-docs).

## Endpoints de películas

Todos requieren autenticación (`Authorization: Bearer <token>`).

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/films` | Lista todas las películas |
| `GET` | `/api/films/:id` | Obtiene una película por ID |
| `POST` | `/api/films` | Crea una película (`title` y `language_id` obligatorios) |
| `PUT` | `/api/films/:id` | Actualiza una película existente (reemplazo completo) |
| `DELETE` | `/api/films/:id` | Elimina una película |

```bash
# Crear una película
curl -X POST http://localhost:3000/api/films \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Mi Película","language_id":1,"rating":"PG-13"}'

# Actualizar una película
curl -X PUT http://localhost:3000/api/films/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Mi Película Actualizada","language_id":1}'

# Eliminar una película
curl -X DELETE http://localhost:3000/api/films/1 \
  -H "Authorization: Bearer <token>"
```

## Endpoints de actores

Todos requieren autenticación (`Authorization: Bearer <token>`).

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/actors` | Lista todos los actores |
| `GET` | `/api/actors/:id` | Obtiene un actor por ID |
| `POST` | `/api/actors` | Crea un actor (`first_name` y `last_name` obligatorios) |
| `PUT` | `/api/actors/:id` | Actualiza un actor existente (reemplazo completo) |
| `DELETE` | `/api/actors/:id` | Elimina un actor |

```bash
# Crear un actor
curl -X POST http://localhost:3000/api/actors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"first_name":"John","last_name":"Doe"}'

# Actualizar un actor
curl -X PUT http://localhost:3000/api/actors/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"first_name":"John","last_name":"Smith"}'

# Eliminar un actor
curl -X DELETE http://localhost:3000/api/actors/1 \
  -H "Authorization: Bearer <token>"
```

## Autenticación

No hay un usuario cargado por defecto para hacer login: primero hay que registrar uno.

```bash
# Registrar un usuario
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"usuario123","password":"Password.123"}'

# Iniciar sesión y obtener el token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"usuario123","password":"Password.123"}'

# Usar el token para consultar películas
curl http://localhost:3000/api/films \
  -H "Authorization: Bearer <token>"
```

## Tests

```bash
npm test
```

Los tests usan mocks (`jest.mock`) para `db`, `bcryptjs` y `jsonwebtoken`, por lo que no requieren una base de datos real corriendo.
