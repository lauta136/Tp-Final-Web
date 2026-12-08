/**
 * Especificación Swagger 2.0 de la API, servida en /api/docs (UI) y /api/docs.json.
 * Los endpoints de autenticación los provee Better Auth bajo /api/auth.
 */

type Schema = Record<string, unknown>;

const ref = (name: string) => ({ $ref: `#/definitions/${name}` });

const idParam = { name: "id", in: "path", required: true, type: "string", description: "ObjectId de MongoDB" };
const pageParams = [
  { name: "page", in: "query", type: "integer", minimum: 1, default: 1 },
  { name: "limit", in: "query", type: "integer", minimum: 1, maximum: 100, default: 10 },
  { name: "incluirInactivos", in: "query", type: "boolean", description: "Solo para admin: incluye registros dados de baja" },
];
const permanenteParam = {
  name: "permanente",
  in: "query",
  type: "boolean",
  default: false,
  description: "true = baja física (borra el documento). false = baja lógica (activo=false).",
};

const err = (description: string) => ({ description, schema: ref("Error") });
const security = [{ cookieAuth: [] }];

/** Genera los paths CRUD de un recurso. */
function crud(opts: {
  tag: string;
  recurso: string;
  nombre: string;
  listParams?: Schema[];
}) {
  const { tag, recurso, nombre } = opts;
  const input = ref(`${nombre}Input`);
  const out = ref(nombre);
  return {
    [`/api/${recurso}`]: {
      get: {
        tags: [tag],
        summary: `Listar ${recurso} (paginado)`,
        parameters: [...pageParams, ...(opts.listParams ?? [])],
        responses: {
          200: {
            description: "Página de resultados",
            schema: {
              type: "object",
              properties: { data: { type: "array", items: out }, pagination: ref("Pagination") },
            },
          },
          400: err("Parámetros inválidos"),
        },
      },
      post: {
        tags: [tag],
        summary: `Crear ${nombre.toLowerCase()} (admin)`,
        security,
        parameters: [{ name: "body", in: "body", required: true, schema: input }],
        responses: {
          201: { description: "Creado", schema: out },
          400: err("Datos inválidos"),
          401: err("Sin sesión"),
          403: err("Sin permisos"),
        },
      },
    },
    [`/api/${recurso}/{id}`]: {
      get: {
        tags: [tag],
        summary: `Obtener ${nombre.toLowerCase()} por id`,
        parameters: [idParam],
        responses: { 200: { description: "OK", schema: out }, 404: err("No encontrado") },
      },
      put: {
        tags: [tag],
        summary: `Reemplazar ${nombre.toLowerCase()} (admin)`,
        security,
        parameters: [idParam, { name: "body", in: "body", required: true, schema: input }],
        responses: {
          200: { description: "Modificado", schema: out },
          400: err("Datos inválidos"),
          401: err("Sin sesión"),
          403: err("Sin permisos"),
          404: err("No encontrado"),
        },
      },
      patch: {
        tags: [tag],
        summary: `Modificar parcialmente ${nombre.toLowerCase()} (admin)`,
        security,
        parameters: [idParam, { name: "body", in: "body", required: true, schema: input }],
        responses: {
          200: { description: "Modificado", schema: out },
          400: err("Datos inválidos"),
          401: err("Sin sesión"),
          403: err("Sin permisos"),
          404: err("No encontrado"),
        },
      },
      delete: {
        tags: [tag],
        summary: `Eliminar ${nombre.toLowerCase()} (admin)`,
        security,
        parameters: [idParam, permanenteParam],
        responses: {
          200: { description: "Baja lógica realizada" },
          204: { description: "Baja física realizada" },
          401: err("Sin sesión"),
          403: err("Sin permisos"),
          404: err("No encontrado"),
          409: err("No se puede eliminar por tener registros asociados"),
        },
      },
    },
  };
}

const auditoria = {
  _id: { type: "string" },
  activo: { type: "boolean" },
  createdAt: { type: "string", format: "date-time" },
  updatedAt: { type: "string", format: "date-time" },
};

const equipoProps = {
  nombre: { type: "string", example: "Club Atlético Los Pinos" },
  ciudad: { type: "string", example: "Rosario" },
  fechaFundacion: { type: "string", format: "date", example: "1985-04-12" },
  cantidadSocios: { type: "integer", example: 350 },
  colores: { type: "string", example: "Verde y blanco" },
};

const jugadorProps = {
  nombre: { type: "string", example: "Juan" },
  apellido: { type: "string", example: "Pérez" },
  fechaNacimiento: { type: "string", format: "date", example: "1998-09-30" },
  dorsal: { type: "integer", minimum: 1, maximum: 99, example: 10 },
  posicion: { type: "string", enum: ["arquero", "defensor", "mediocampista", "delantero"] },
  goles: { type: "integer", minimum: 0, example: 4 },
};

const partidoProps = {
  fecha: { type: "string", format: "date-time" },
  jornada: { type: "integer", minimum: 1, example: 3 },
  estadio: { type: "string", example: "Estadio Municipal" },
  jugado: { type: "boolean" },
  golesLocal: { type: "integer", minimum: 0, "x-nullable": true },
  golesVisitante: { type: "integer", minimum: 0, "x-nullable": true },
};

export const swaggerDocument = {
  swagger: "2.0",
  info: {
    title: "Liga Amateur API",
    version: "1.0.0",
    description:
      "API REST de la Liga Amateur. Las operaciones de escritura requieren una sesión con rol admin " +
      "(cookie emitida por Better Auth en POST /api/auth/sign-in/email).",
  },
  basePath: "/",
  schemes: ["https", "http"],
  consumes: ["application/json"],
  produces: ["application/json"],
  securityDefinitions: {
    cookieAuth: { type: "apiKey", in: "header", name: "Cookie", description: "Cookie de sesión de Better Auth" },
  },
  tags: [
    { name: "Equipos" },
    { name: "Jugadores" },
    { name: "Partidos" },
    { name: "Autenticación", description: "Provistos por Better Auth" },
    { name: "Sistema" },
  ],
  paths: {
    ...crud({
      tag: "Equipos",
      recurso: "equipos",
      nombre: "Equipo",
      listParams: [{ name: "search", in: "query", type: "string", description: "Busca por nombre o ciudad" }],
    }),
    ...crud({
      tag: "Jugadores",
      recurso: "jugadores",
      nombre: "Jugador",
      listParams: [
        { name: "search", in: "query", type: "string", description: "Busca por nombre o apellido" },
        { name: "equipo", in: "query", type: "string", description: "Filtra por id de equipo" },
        { name: "posicion", in: "query", type: "string", enum: jugadorProps.posicion.enum },
      ],
    }),
    ...crud({
      tag: "Partidos",
      recurso: "partidos",
      nombre: "Partido",
      listParams: [
        { name: "equipo", in: "query", type: "string", description: "Partidos en los que participa el equipo" },
        { name: "jornada", in: "query", type: "integer" },
        { name: "jugado", in: "query", type: "boolean" },
      ],
    }),
    "/api/partidos/tabla": {
      get: {
        tags: ["Partidos"],
        summary: "Tabla de posiciones",
        responses: { 200: { description: "OK", schema: { type: "array", items: ref("FilaTabla") } } },
      },
    },
    "/api/auth/sign-up/email": {
      post: {
        tags: ["Autenticación"],
        summary: "Registro (rol por defecto: user)",
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: {
              type: "object",
              required: ["name", "email", "password"],
              properties: { name: { type: "string" }, email: { type: "string" }, password: { type: "string", minLength: 8 } },
            },
          },
        ],
        responses: { 200: { description: "Usuario creado y sesión iniciada" }, 422: { description: "Email ya registrado" } },
      },
    },
    "/api/auth/sign-in/email": {
      post: {
        tags: ["Autenticación"],
        summary: "Inicio de sesión",
        parameters: [
          {
            name: "body",
            in: "body",
            required: true,
            schema: {
              type: "object",
              required: ["email", "password"],
              properties: { email: { type: "string" }, password: { type: "string" } },
            },
          },
        ],
        responses: { 200: { description: "Sesión iniciada (Set-Cookie)" }, 401: { description: "Credenciales inválidas" } },
      },
    },
    "/api/auth/sign-out": {
      post: { tags: ["Autenticación"], summary: "Cierre de sesión", security, responses: { 200: { description: "OK" } } },
    },
    "/api/auth/get-session": {
      get: { tags: ["Autenticación"], summary: "Sesión actual", security, responses: { 200: { description: "Sesión o null" } } },
    },
    "/api/config": {
      get: {
        tags: ["Sistema"],
        summary: "Configuración pública para el frontend",
        responses: {
          200: { description: "OK", schema: { type: "object", properties: { googleEnabled: { type: "boolean" } } } },
        },
      },
    },
    "/api/health": {
      get: { tags: ["Sistema"], summary: "Estado del servicio", responses: { 200: { description: "OK" } } },
    },
  },
  definitions: {
    Error: {
      type: "object",
      properties: {
        message: { type: "string" },
        errors: {
          type: "array",
          items: { type: "object", properties: { campo: { type: "string" }, mensaje: { type: "string" } } },
        },
      },
    },
    Pagination: {
      type: "object",
      properties: {
        page: { type: "integer" },
        limit: { type: "integer" },
        total: { type: "integer" },
        totalPages: { type: "integer" },
      },
    },
    EquipoInput: {
      type: "object",
      required: ["nombre", "ciudad", "fechaFundacion", "cantidadSocios"],
      properties: { ...equipoProps, activo: { type: "boolean" } },
    },
    Equipo: { type: "object", properties: { ...auditoria, ...equipoProps } },
    EquipoResumen: {
      type: "object",
      properties: { _id: { type: "string" }, nombre: { type: "string" }, ciudad: { type: "string" }, colores: { type: "string" } },
    },
    JugadorInput: {
      type: "object",
      required: ["nombre", "apellido", "fechaNacimiento", "dorsal", "posicion", "equipo"],
      properties: { ...jugadorProps, equipo: { type: "string", description: "Id del equipo" }, activo: { type: "boolean" } },
    },
    Jugador: { type: "object", properties: { ...auditoria, ...jugadorProps, equipo: ref("EquipoResumen") } },
    PartidoInput: {
      type: "object",
      required: ["equipoLocal", "equipoVisitante", "fecha", "jornada", "estadio"],
      properties: {
        equipoLocal: { type: "string" },
        equipoVisitante: { type: "string" },
        ...partidoProps,
        activo: { type: "boolean" },
      },
    },
    Partido: {
      type: "object",
      properties: { ...auditoria, equipoLocal: ref("EquipoResumen"), equipoVisitante: ref("EquipoResumen"), ...partidoProps },
    },
    FilaTabla: {
      type: "object",
      properties: Object.fromEntries(
        ["pj", "pg", "pe", "pp", "gf", "gc", "dg", "pts"].map((k) => [k, { type: "integer" }]).concat([
          ["equipoId", { type: "string" }],
          ["nombre", { type: "string" }],
        ]),
      ),
    },
  },
};
