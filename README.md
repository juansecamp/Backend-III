# 🚚 ShipNow API

API REST de ShipNow desarrollada con **Node.js, Express y MongoDB (Mongoose)**, organizada en una arquitectura profesional de **3 capas: Controller → Service → Repository**.

Pre-entrega Módulo 1 — Programación Backend III: Testing y Escalabilidad (Coderhouse).

---

## 📁 Estructura del proyecto

```
Backend-III/
├── .env.example            # Claves necesarias, sin valores reales
├── .gitignore              # Excluye node_modules y .env
├── package.json
├── package-lock.json       # Versiones exactas de las dependencias
└── src/
    ├── server.js           # Arranque: valida config, conecta a Mongo y levanta el server
    ├── app.js              # Configuración de Express (middlewares y rutas)
    ├── config/
    │   ├── env.config.js   # Único lugar que lee process.env; valida PORT, MONGODB_URI y NODE_ENV
    │   └── database.config.js  # Conexión a MongoDB (timeout de 5 segundos)
    ├── constants/
    │   └── index.js        # Objetos congelados: USER_ROLES, PRODUCT_STATUS, NODE_ENVS, HTTP_STATUS
    ├── utils/
    │   └── AppError.js     # Error de negocio con status HTTP
    ├── models/             # Solo esquemas de Mongoose
    ├── repositories/       # Único lugar que usa los modelos de Mongoose
    ├── services/           # Lógica de negocio
    ├── controllers/        # Manejo de req/res
    ├── routes/             # Solo conectan path → método del controller
    └── middlewares/
        └── errorHandler.js # Manejo centralizado de errores y rutas inexistentes
```

## ▶️ Cómo correr el proyecto localmente

**Requisitos:** Node.js 18 o superior (declarado en `engines` del `package.json`) y una base de MongoDB (local o [MongoDB Atlas](https://www.mongodb.com/atlas)).

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/juansecamp/Backend-III.git
   cd Backend-III
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Crear el archivo `.env` a partir del ejemplo y completar los valores:
   ```bash
   cp .env.example .env              # Linux / Mac
   Copy-Item .env.example .env       # Windows (PowerShell)
   ```
   ```env
   PORT=8080
   MONGODB_URI=mongodb://127.0.0.1:27017/shipnow
   NODE_ENV=development
   ```
4. Iniciar el servidor:
   ```bash
   npm run dev     # con recarga automática
   # o
   npm start
   ```
5. Abrir `http://localhost:8080` → debería responder `ShipNow API funcionando 🚀`.

### ¿Qué pasa si falta una variable?

Si se borra, por ejemplo, `MONGODB_URI` del `.env`, la app **no arranca** y muestra:

```
❌ ShipNow no pudo iniciar:
   [config] Faltan variables de entorno obligatorias: MONGODB_URI. Revisá tu archivo .env (podés usar .env.example como guía).
```

También valida que `PORT` sea un número y que `NODE_ENV` sea `development`, `production` o `test`.

Antes de conectar se muestra `⏳ Conectando a MongoDB...`. Si la URI es válida pero MongoDB no responde, la conexión se corta a los **5 segundos** (`serverSelectionTimeoutMS: 5000`) en lugar de quedar esperando los 30 segundos que usa Mongoose por defecto.

## 🔌 Endpoints

### Productos — `/api/products`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/products` | Lista productos **con stock disponible** |
| GET | `/api/products?all=true` | Lista todos los productos (incluye sin stock) |
| GET | `/api/products/:pid` | Obtiene un producto por ID |
| POST | `/api/products` | Crea un producto |
| PATCH | `/api/products/:pid` | Actualiza parcialmente un producto |
| DELETE | `/api/products/:pid` | Borrado lógico de un producto |

Ejemplo de body para crear:
```json
{
  "title": "Caja de cartón mediana",
  "description": "40x30x30 cm",
  "code": "CAJA-M-001",
  "price": 1500,
  "stock": 20,
  "category": "embalaje"
}
```

### Usuarios — `/api/users`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/users` | Lista usuarios activos (sin contraseña) |
| GET | `/api/users/:uid` | Obtiene un usuario por ID |
| POST | `/api/users` | Crea un usuario (contraseña encriptada con bcrypt) |
| PATCH | `/api/users/:uid` | Actualiza nombre, apellido o rol |
| DELETE | `/api/users/:uid` | Baja lógica del usuario |

Ejemplo de body para crear:
```json
{
  "firstName": "Ana",
  "lastName": "Gómez",
  "email": "ana@mail.com",
  "password": "123456",
  "role": "user"
}
```

## 🧠 ¿Por qué separé la lógica entre Service y Repository?

El criterio fue: **el Repository sabe *cómo* se guardan y buscan los datos; el Service sabe *qué* reglas tiene el negocio.**

**En el Repository** dejé todo lo que depende de MongoDB/Mongoose:
- **Filtros por defecto**: los productos borrados (`isDeleted: true`) y los usuarios inactivos (`isActive: false`) nunca se devuelven. Así ninguna otra capa tiene que acordarse de filtrarlos.
- **Proyecciones**: la contraseña de los usuarios y los campos internos (`__v`, `isDeleted`) nunca salen de la base hacia el resto de la app.
- **Detalles técnicos**: validar que un ID sea un `ObjectId` válido, usar `.lean()`, ordenar por fecha, implementar el borrado lógico.

**En el Service** dejé las reglas de negocio:
- El **estado del producto se calcula a partir del stock** (`AVAILABLE` / `OUT_OF_STOCK`), salvo que esté `DISCONTINUED`. En una actualización solo se recalcula si cambia el `stock` o el `status`.
- Por defecto **se ocultan los productos sin stock** al listar.
- Validaciones: campos obligatorios, precio y stock no negativos, código de producto y email **no duplicados**, rol válido.
- **Encriptar la contraseña** y asignar el rol por defecto (`USER_ROLES.USER`).

Beneficios de esta separación:
- Si mañana cambio MongoDB por otra base de datos, **solo reescribo los repositories**; services y controllers no se tocan.
- La lógica de negocio se puede **testear** reemplazando el repository por uno falso, sin necesitar una base de datos real (útil para los próximos módulos de testing).
- Los Services reciben el repository **por constructor** (`new ProductService(productRepository)`), así en los tests se les puede pasar un repository falso.
- El Controller queda enfocado solo en HTTP (leer `req`, responder con el status correcto) y **nunca importa Mongoose**.

## ✅ Checklist de la consigna

- [x] Carpetas `controllers/`, `services/`, `repositories/`, `models/` y `config/`
- [x] Flujo Controller → Service → Repository; el Controller no importa Mongoose
- [x] `.env` fuera del repo (en `.gitignore`) y `.env.example` incluido
- [x] La app no arranca y muestra un error claro si falta `PORT`, `MONGODB_URI` o `NODE_ENV`
- [x] Roles y estados vía objetos congelados (`Object.freeze`), sin strings sueltos
- [x] Routers mínimos: solo path → método del Controller
- [x] Sin `process.env` fuera de `src/config/env.config.js`
- [x] Modelos que solo definen el esquema