/**
 * Carga datos de ejemplo y crea los usuarios de prueba (admin y user).
 * ¡Borra los equipos, jugadores y partidos existentes! Los usuarios no se borran.
 *
 *   npm run seed         (desarrollo)
 *   npm run seed:prod    (sobre el build, por ejemplo desde la shell de Render)
 */
import { connectDatabase, disconnectDatabase, mongoClient } from "./config/db.js";
import { auth } from "./lib/auth.js";
import { EquipoModel } from "./modules/equipos/equipo.model.js";
import { JugadorModel } from "./modules/jugadores/jugador.model.js";
import { PartidoModel } from "./modules/partidos/partido.model.js";

async function ensureUser(name: string, email: string | undefined, password: string | undefined, role: "admin" | "user") {
  if (!email || !password) {
    console.warn(`  - Se omite el usuario ${role}: faltan SEED_${role.toUpperCase()}_EMAIL / _PASSWORD`);
    return;
  }
  const users = mongoClient.db().collection("user");
  if (!(await users.findOne({ email }))) {
    await auth.api.signUpEmail({ body: { name, email, password } });
    console.log(`  - Usuario creado: ${email}`);
  } else {
    console.log(`  - Usuario existente: ${email}`);
  }
  await users.updateOne({ email }, { $set: { role } });
}

const dias = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function seed() {
  await connectDatabase();

  console.log("Usuarios de prueba:");
  await ensureUser("Administrador", process.env.SEED_ADMIN_EMAIL, process.env.SEED_ADMIN_PASSWORD, "admin");
  await ensureUser("Usuario de prueba", process.env.SEED_USER_EMAIL, process.env.SEED_USER_PASSWORD, "user");

  console.log("Datos de ejemplo:");
  await Promise.all([PartidoModel.deleteMany({}), JugadorModel.deleteMany({}), EquipoModel.deleteMany({})]);

  const equipos = await EquipoModel.insertMany([
    { nombre: "Club Atlético Los Pinos", ciudad: "Rosario", fechaFundacion: new Date("1985-04-12"), cantidadSocios: 350, colores: "Verde y blanco" },
    { nombre: "Deportivo Barrio Norte", ciudad: "Rosario", fechaFundacion: new Date("1992-08-03"), cantidadSocios: 210, colores: "Azul y amarillo" },
    { nombre: "Unión Fisherton", ciudad: "Funes", fechaFundacion: new Date("2001-03-21"), cantidadSocios: 180, colores: "Rojo y negro" },
    { nombre: "Sportivo Alberdi", ciudad: "Rosario", fechaFundacion: new Date("1978-11-09"), cantidadSocios: 420, colores: "Celeste y blanco" },
    { nombre: "Atlético Granadero", ciudad: "Granadero Baigorria", fechaFundacion: new Date("2010-06-15"), cantidadSocios: 95, colores: "Naranja" },
    { nombre: "Juventud Unida", ciudad: "Villa Gobernador Gálvez", fechaFundacion: new Date("1999-02-28"), cantidadSocios: 160, colores: "Blanco y violeta" },
  ]);
  console.log(`  - ${equipos.length} equipos`);

  const nombres = ["Juan", "Martín", "Lucas", "Nicolás", "Federico", "Tomás", "Agustín", "Matías", "Franco", "Gonzalo", "Bruno", "Ezequiel"];
  const apellidos = ["Pérez", "Gómez", "Rodríguez", "Fernández", "López", "Martínez", "Sosa", "Romero", "Álvarez", "Benítez", "Acosta", "Medina"];
  const posiciones = ["arquero", "defensor", "defensor", "mediocampista", "mediocampista", "delantero"] as const;

  const jugadores = equipos.flatMap((equipo, ei) =>
    posiciones.map((posicion, pi) => ({
      nombre: nombres[(ei * 2 + pi) % nombres.length],
      apellido: apellidos[(ei * 5 + pi * 7) % apellidos.length],
      fechaNacimiento: new Date(1990 + ((ei + pi * 3) % 14), (ei * 3 + pi) % 12, 1 + ((ei + pi) * 4) % 27),
      dorsal: posicion === "arquero" ? 1 : [2, 4, 5, 8, 9][pi - 1],
      posicion,
      goles: posicion === "delantero" ? 2 + ((ei * 3) % 6) : posicion === "mediocampista" ? (ei + pi) % 3 : 0,
      equipo: equipo._id,
    })),
  );
  await JugadorModel.insertMany(jugadores);
  console.log(`  - ${jugadores.length} jugadores`);

  // Fixture: 3 jornadas jugadas y 2 por jugar.
  const [a, b, c, d, e, f] = equipos.map((x) => x._id);
  const cruces = [
    [[a, b], [c, d], [e, f]],
    [[a, c], [b, e], [d, f]],
    [[f, a], [d, b], [c, e]],
    [[a, d], [b, f], [e, c]],
    [[e, a], [c, b], [f, d]],
  ];
  const resultados = [[2, 1], [0, 0], [3, 2], [1, 1], [2, 0], [0, 1], [1, 3], [2, 2], [4, 1]];
  const estadios = ["Estadio Municipal", "Cancha Los Pinos", "Polideportivo Norte"];

  const partidos = cruces.flatMap((jornada, ji) =>
    jornada.map(([local, visitante], pi) => {
      const jugado = ji < 3;
      const [gl, gv] = resultados[ji * 3 + pi] ?? [0, 0];
      return {
        equipoLocal: local,
        equipoVisitante: visitante,
        jornada: ji + 1,
        fecha: dias((ji - 3) * 7 + pi),
        estadio: estadios[pi],
        jugado,
        golesLocal: jugado ? gl : null,
        golesVisitante: jugado ? gv : null,
      };
    }),
  );
  await PartidoModel.insertMany(partidos);
  console.log(`  - ${partidos.length} partidos`);

  await disconnectDatabase();
  console.log("Seed finalizado.");
}

seed().catch(async (error) => {
  console.error(error);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
