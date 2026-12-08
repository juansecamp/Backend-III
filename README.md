# 🚚 ShipNow API

API REST de ShipNow desarrollada con **Node.js, Express y MongoDB (Mongoose)**, organizada en una arquitectura profesional de **3 capas: Controller → Service → Repository**.

Programación Backend III: Testing y Escalabilidad (Coderhouse).

- **Pre-entrega 1:** arquitectura por capas y configuración de entorno validada.
- **Pre-entrega 2:** módulo de mocking para generar usuarios, repartidores, pedidos y entregas de prueba (`/api/mocks`).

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
    │   └── index.js        # Roles, estados, prioridades y config de mocks (Object.freeze)
    ├── utils/
    │   ├── AppError.js     # Error de negocio con status HTTP
    │   └── mocking.js      # Generadores de datos falsos con Faker
    ├── models/             # Solo esquemas de Mongoose (product, user, order, delivery)
    ├── repositories/       # Único lugar que usa los modelos de Mongoose
    ├── services/           # Lógica de negocio
    ├── controllers/        # Manejo de req/res
    ├── routes/             # Solo conectan path → método del controller (incluye mocks.router.js)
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
2. Instalar dependencias (incluye `@faker-js/faker` para los mocks):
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
| GET | `/api/users?role=courier` | Filtra por rol (`admin`, `user`, `courier`) |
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

### Pedidos — `/api/orders`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/orders` | Lista pedidos con los datos del cliente |
| GET | `/api/orders?status=delivered&priority=urgent` | Filtra por estado y/o prioridad |
| GET | `/api/orders/:oid` | Obtiene un pedido por ID |

### Entregas — `/api/deliveries`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/deliveries` | Lista entregas con su pedido y su repartidor |
| GET | `/api/deliveries?status=in_transit` | Filtra por estado |
| GET | `/api/deliveries/:did` | Obtiene una entrega por ID |

Por ahora pedidos y entregas solo se cargan con los mocks; estos endpoints sirven para ver lo que se insertó.

## 🧪 Mocking y carga de datos de prueba — `/api/mocks`

Los datos se generan con [Faker](https://fakerjs.dev) (en español) y respetan los modelos reales y las constantes del proyecto.

### Qué datos se generan

| Entidad | Datos | Valores permitidos (constantes) |
|---|---|---|
| Usuario | nombre, apellido, email `@test.com`, contraseña `coder123` encriptada | `USER_ROLES`: `user`, `courier` (los admins no se generan) |
| Repartidor | un usuario con rol `courier` | `USER_ROLES.COURIER` |
| Pedido | código `ORD-XXXXXXXX`, cliente, ítems, total, dirección | `ORDER_STATUS`: `pending`, `confirmed`, `in_transit`, `delivered`, `cancelled` · `ORDER_PRIORITY`: `low`, `normal`, `high`, `urgent` |
| Entrega | pedido, repartidor, fecha programada, fecha de entrega | `DELIVERY_STATUS`: `pending`, `assigned`, `in_transit`, `delivered`, `cancelled` |

### Relaciones que se respetan

- **Pedido ↔ usuario:** cada pedido pertenece a un usuario con rol `user` (cliente).
- **Entrega ↔ pedido:** cada pedido tiene exactamente una entrega, y su estado sale del estado del pedido:

  | Estado del pedido | Estado de la entrega | ¿Tiene repartidor? |
  |---|---|---|
  | `pending` | `pending` | No |
  | `confirmed` | `assigned` | Sí |
  | `in_transit` | `in_transit` | Sí |
  | `delivered` | `delivered` | Sí (y tiene `deliveredAt`) |
  | `cancelled` | `cancelled` | No |

- **Repartidor:** cuando una entrega tiene repartidor, siempre es un usuario con rol `courier`.

Esta tabla está en las constantes (`DELIVERY_STATUS_BY_ORDER` y `DELIVERY_STATUS_WITH_COURIER`), no escrita a mano en el código.

### Endpoints que NO guardan nada (solo devuelven datos simulados)

| Método | Ruta | Devuelve |
|---|---|---|
| GET | `/api/mocks/users?qty=2` | Usuarios con rol al azar (`user` o `courier`) |
| GET | `/api/mocks/users?qty=5&role=user` | Usuarios con un rol específico |
| GET | `/api/mocks/couriers?qty=3` | Repartidores |
| GET | `/api/mocks/orders?qty=4` | Pedidos con sus entregas, más los clientes y repartidores generados, para ver las relaciones por `_id` |

Ejemplo `GET /api/mocks/users?qty=2`:
```json
{
  "status": "success",
  "payload": [
    { "_id": "fddf14d1ab6fa8eeebfc9beb", "firstName": "Felipe", "lastName": "Samaniego", "email": "felipe.samaniego.8960@test.com", "role": "courier", "isActive": true },
    { "_id": "b6a884fca47c0bc5e11b0a8d", "firstName": "Rosalía", "lastName": "Delgadillo", "email": "rosalia.delgadillo.6561@test.com", "role": "user", "isActive": true }
  ]
}
```
La contraseña no se muestra, igual que en el resto de la API.

### Endpoint que SÍ inserta en MongoDB

`POST /api/mocks/seed?entity=<entidad>&qty=<cantidad>`

| entity | Qué inserta |
|---|---|
| `users` (por defecto) | Usuarios con rol `user` o `courier` |
| `couriers` | Solo repartidores |
| `orders` | Pedidos con sus entregas, usando clientes y repartidores **que ya estén en la base** |

Ejemplo `POST /api/mocks/seed?qty=10`:
```json
{ "status": "success", "insertados": 10, "coleccion": "users" }
```

Ejemplo `POST /api/mocks/seed?entity=orders&qty=20`:
```json
{ "status": "success", "insertados": 20, "coleccion": "orders", "entregas": 20 }
```

**Carga controlada:**
- `qty` es opcional (por defecto 10) y tiene que ser un entero entre 1 y 100. Si no, responde 400.
- `entity` solo acepta `users`, `couriers` u `orders`.
- Para cargar pedidos tiene que haber clientes y repartidores en la base. Si no hay, responde 400 y te dice qué seed correr primero.

### Cómo probarlo paso a paso (Thunder Client o Postman)

1. Ver datos sin guardar nada: `GET http://localhost:8080/api/mocks/orders?qty=3`
2. Cargar usuarios: `POST http://localhost:8080/api/mocks/seed?qty=10`
3. Cargar repartidores: `POST http://localhost:8080/api/mocks/seed?entity=couriers&qty=5`
4. Cargar pedidos con entregas: `POST http://localhost:8080/api/mocks/seed?entity=orders&qty=20`
5. Verificar lo insertado:
   - `GET http://localhost:8080/api/users?role=courier`
   - `GET http://localhost:8080/api/orders`
   - `GET http://localhost:8080/api/deliveries`

Todos los usuarios generados tienen la contraseña `coder123`.

### Cómo está dividido en capas

- `routes/mocks.router.js`: solo conecta cada ruta con el controller.
- `controllers/mocks.controller.js`: lee `qty`, `role` y `entity` de la query y responde.
- `services/mocks.service.js`: valida la cantidad, arma las relaciones (qué cliente tiene cada pedido, qué repartidor va en cada entrega) y decide qué insertar.
- `utils/mocking.js`: genera cada objeto falso con Faker. Es el único archivo que usa Faker.
- `repositories/`: `insertMany` y `getIdsByRole` para guardar y buscar en MongoDB.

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

**Pre-entrega 1**

- [x] Carpetas `controllers/`, `services/`, `repositories/`, `models/` y `config/`
- [x] Flujo Controller → Service → Repository; el Controller no importa Mongoose
- [x] `.env` fuera del repo (en `.gitignore`) y `.env.example` incluido
- [x] La app no arranca y muestra un error claro si falta `PORT`, `MONGODB_URI` o `NODE_ENV`
- [x] Roles y estados vía objetos congelados (`Object.freeze`), sin strings sueltos
- [x] Routers mínimos: solo path → método del Controller
- [x] Sin `process.env` fuera de `src/config/env.config.js`
- [x] Modelos que solo definen el esquema

**Pre-entrega 2**

- [x] Router específico bajo `/api/mocks`, con la lógica separada en controller, service, utils y repositories
- [x] Endpoints que devuelven datos simulados sin guardarlos (`GET /api/mocks/...`)
- [x] Endpoint que inserta datos de prueba de forma controlada (`POST /api/mocks/seed`)
- [x] Usuarios con roles válidos; pedidos con estados y prioridades permitidos
- [x] Relaciones pedido ↔ usuario, entrega ↔ pedido y repartidor con rol `courier`
- [x] Roles, estados y prioridades salen de las constantes