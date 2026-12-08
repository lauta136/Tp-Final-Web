import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { app } from "./app.js";

try {
  await connectDatabase();
  app.listen(env.PORT, () => {
    console.log(`API escuchando en http://localhost:${env.PORT}`);
  });
} catch (error) {
  console.error("No se pudo iniciar el servidor:", error);
  process.exit(1);
}
