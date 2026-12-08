# Liga Amateur

Aplicación web full stack para administrar y seguir un torneo de fútbol amateur. El sitio público muestra la **tabla de posiciones**, el **fixture con resultados**, los **equipos** y los **planteles**; un panel de administración privado permite gestionar todos esos datos.

> Trabajo Práctico Final — Metodologías y Desarrollos Web (UAI, Turno Mañana, 2026).

- **Frontend:** https://liga-amateur-uai.vercel.app
- **Backend:** https://liga-amateur-api-bicc.onrender.com — documentación de la API en [`/api/docs`](https://liga-amateur-api-bicc.onrender.com/api/docs)

---

## Integrantes y responsabilidades

| Integrante | Modelo a cargo | Requisitos opcionales |
| --- | --- | --- |
| Berca, Lautaro | `equipos` | Paginación de equipos · API documentada con Swagger 2.0 |
| Koch, Maximiliano | `jugadores` | Paginación de jugadores · Inicio de sesión con Google |
| Bocadi, Juan Cruz | `partidos` | Paginación de partidos · Panel de administración de sesiones y permisos |

---

## Funcionalidades

**Vista pública (sin sesión)**
- Inicio con tabla de posiciones (calculada a partir de los partidos jugados), últimos resultados y goleadores.
- Listado de equipos, jugadores y partidos con búsqueda, filtros y paginación.

**Autenticación**
- Registro, inicio y cierre de sesión con email y contraseña (Better Auth, sesiones persistidas en MongoDB).
- Inicio de sesión con Google (se activa al configurar las credenciales).
- Roles `user` y `admin`. Todo usuario nuevo recibe el rol `user`; el rol no puede elegirse al registrarse.

**Panel de administración (`/admin`, solo rol `admin`)**
- CRUD completo de equipos, jugadores y partidos: listado, alta, modificación y eliminación.
- **Baja lógica** (“Dar de baja”: el registro queda inactivo y deja de verse en el sitio público, se puede reactivar) y **baja física** (“Eliminar”: borra el documento). Ambas piden confirmación en una ventana modal.
- Gestión de usuarios: cambio de rol y consulta o revocación de sesiones activas.

### Modelos

| Modelo | Atributos | Reglas |
| --- | --- | --- |
| **Equipo** | `nombre` (texto, único), `ciudad` (texto), `fechaFundacion` (fecha), `cantidadSocios` (número), `colores` (texto), `activo` (booleano) | La fundación no puede ser futura. No se puede eliminar físicamente un equipo con jugadores o partidos asociados (409). |
| **Jugador** | `nombre`, `apellido` (texto), `fechaNacimiento` (fecha), `dorsal` (número 1–99), `posicion` (enum), `goles` (número), `equipo` (referencia), `activo` (booleano) | Edad entre 16 y 60 años. El equipo debe existir y estar activo. |
| **Partido** | `equipoLocal`, `equipoVisitante` (referencias), `fecha` (fecha y hora), `jornada` (número), `estadio` (texto), `jugado` (booleano), `golesLocal`, `golesVisitante` (número), `activo` (booleano) | Local y visitante distintos. Un partido jugado requiere resultado y no puede tener fecha futura. |

---

## Stack tecnológico

| Capa | Tecnologías |
| --- | --- |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Zod |
| Base de datos | MongoDB Atlas |
| Autenticación | Better Auth (email y contraseña, Google, plugin `admin` para roles y sesiones) |
| Frontend | React 19, Vite, TypeScript, React Router, React Hook Form, Zod |
| Estado global | Redux Toolkit y RTK Query |
| Documentación | Swagger 2.0 con `swagger-ui-express` |
| Despliegue | Render (backend) y Vercel (frontend) |

## Arquitectura

```
.
├── backend/                 API REST (Express + TypeScript)
│   └── src/
│       ├── config/          variables de entorno (validadas con Zod) y conexión a MongoDB
│       ├── lib/auth.ts      configuración de Better Auth
│       ├── middlewares/     sesión, roles (401/403), validación (400) y manejo de errores
│       ├── modules/         un módulo por modelo: model · schema · controller · routes
│       │   ├── equipos/
│       │   ├── jugadores/
│       │   └── partidos/
│       ├── docs/swagger.ts  especificación Swagger 2.0
│       ├── app.ts           armado de la aplicación Express
│       ├── index.ts         punto de entrada
│       └── seed.ts          datos de ejemplo y usuarios de prueba
└── frontend/                SPA (React + Vite + TypeScript)
    └── src/
        ├── store/           store de Redux y API base de RTK Query
        ├── lib/             cliente de Better Auth, utilidades y tipos
        ├── components/      layout, modal, modal de confirmación, paginación, rutas protegidas
        ├── features/        una carpeta por modelo: API (RTK Query), esquema Zod, formulario y páginas
        └── pages/           inicio, layout de administración y 404
```

**Flujo de una petición** (por ejemplo, alta de un jugador):
formulario (React Hook Form + Zod) → mutación de RTK Query (`POST /api/jugadores`, con la cookie de sesión) → `loadSession` carga el usuario → `requireAdmin` (401/403) → `validateBody` (400) → controlador → Mongoose → MongoDB. Al responder, RTK Query invalida las etiquetas afectadas y las vistas pública y de administración se actualizan solas.

**Mismo origen para las cookies.** El frontend siempre llama a rutas relativas `/api/...`. En desarrollo, Vite reenvía `/api` al backend (`vite.config.ts`); en producción lo hace Vercel (`frontend/vercel.json`). Así la cookie de sesión de Better Auth es de primera parte y funciona en cualquier navegador sin configurar CORS ni cookies de terceros.

### Endpoints

| Acción | Método | Ruta | Acceso |
| --- | --- | --- | --- |
| Listar (paginado y con filtros) | `GET` | `/api/{equipos,jugadores,partidos}?page=&limit=` | Público |
| Obtener por id | `GET` | `/api/{recurso}/:id` | Público |
| Crear | `POST` | `/api/{recurso}` | Admin |
| Modificar | `PUT` / `PATCH` | `/api/{recurso}/:id` | Admin |
| Baja lógica | `DELETE` | `/api/{recurso}/:id` | Admin |
| Baja física | `DELETE` | `/api/{recurso}/:id?permanente=true` | Admin |
| Tabla de posiciones | `GET` | `/api/partidos/tabla` | Público |
| Autenticación | varios | `/api/auth/*` (Better Auth) | — |

Códigos de estado: `200`, `201` (creado), `204` (baja física), `400` (datos inválidos, con detalle por campo), `401` (sin sesión), `403` (sin permisos), `404` (inexistente), `409` (duplicado o con registros asociados).

---

## Ejecución en entorno local

### Requisitos previos
- Node.js 20 o superior y npm.
- Una base MongoDB: un cluster gratuito de MongoDB Atlas o MongoDB instalado localmente.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # completar los valores (ver tabla de variables)
npm run seed              # carga datos de ejemplo y crea los usuarios de prueba
npm run dev               # http://localhost:3000 · docs en http://localhost:3000/api/docs
```

Para generar `BETTER_AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
cp .env.example .env      # opcional: solo si el backend no corre en localhost:3000
npm run dev               # http://localhost:5173
```

### Scripts

| Carpeta | Script | Descripción |
| --- | --- | --- |
| backend | `npm run dev` | Servidor con recarga automática |
| backend | `npm run build` / `npm start` | Compila a `dist/` y lo ejecuta |
| backend | `npm run seed` | Datos de ejemplo y usuarios de prueba (**borra** equipos, jugadores y partidos) |
| backend | `npm run typecheck` | Verificación de tipos |
| frontend | `npm run dev` | Servidor de desarrollo |
| frontend | `npm run build` | Verificación de tipos y build de producción |

---

## Variables de entorno

### Backend (`backend/.env`)

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto de la API | `3000` |
| `NODE_ENV` | `development` o `production` | `development` |
| `MONGODB_URI` | Cadena de conexión a MongoDB | `mongodb+srv://usuario:password@cluster.mongodb.net/liga-amateur` |
| `BETTER_AUTH_SECRET` | Secreto para firmar sesiones (mínimo 32 caracteres) | salida de `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | URL pública desde la que el navegador accede a `/api/auth`. Es la URL del **frontend**, porque este reenvía `/api` al backend | `http://localhost:5173` |
| `FRONTEND_URL` | Origen del frontend (CORS y orígenes de confianza) | `http://localhost:5173` |
| `GOOGLE_CLIENT_ID` | Client ID de OAuth de Google (opcional) | — |
| `GOOGLE_CLIENT_SECRET` | Client secret de OAuth de Google (opcional) | — |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Usuario admin que crea el seed | `admin@liga.test` |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` | Usuario con rol user que crea el seed | `user@liga.test` |

Si `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` quedan vacías, el inicio de sesión con Google se desactiva y el botón no se muestra.

### Frontend (`frontend/.env`)

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `VITE_API_PROXY_TARGET` | Backend al que Vite reenvía `/api` durante el desarrollo | `http://localhost:3000` |

---

## Despliegue

1. **MongoDB Atlas:** crear un cluster gratuito y un usuario de base de datos; en *Network Access* permitir `0.0.0.0/0` (Render no tiene IP fija).
2. **Backend en Render** (*Web Service*):
   - Root directory: `backend` · Build command: `npm install --include=dev && npm run build` (con `NODE_ENV=production`, npm omite las dependencias de desarrollo y faltaría el compilador de TypeScript) · Start command: `npm start`.
   - Variables: las de la tabla anterior, con `NODE_ENV=production` y `BETTER_AUTH_URL` y `FRONTEND_URL` iguales a la URL de Vercel.
   - Cargar los datos de ejemplo una vez. El plan gratuito de Render no tiene shell, así que se corre localmente apuntando a Atlas: en `backend/.env`, `MONGODB_URI` con la cadena de Atlas y luego `npm run seed`.
3. **Frontend en Vercel:** importar el repositorio con root directory `frontend` (Vite se detecta solo). Antes, reemplazar en `frontend/vercel.json` la URL del backend de Render.
4. **Google (opcional):** en Google Cloud Console crear credenciales OAuth (aplicación web) con:
   - Orígenes autorizados: `https://<frontend>.vercel.app`
   - URI de redirección: `https://<frontend>.vercel.app/api/auth/callback/google`

## Usuarios de prueba

Los crea `npm run seed` con los valores de `SEED_*`. Las contraseñas no se versionan: se envían en el correo de entrega.

| Rol | Email |
| --- | --- |
| admin | `admin@liga.test` |
| user | `user@liga.test` |

## Flujo de trabajo

- Todo cambio entra a `main` mediante Pull Request con descripción (qué se hizo y cómo verificarlo); no se hacen commits directos sobre `main`.
- Ramas con el formato `feat/<modelo>-<descripción>`, `fix/...`, `docs/...`.
- Ningún archivo `.env` se versiona. Verificación antes de la entrega:

```bash
git log --all -- "*.env"
```
