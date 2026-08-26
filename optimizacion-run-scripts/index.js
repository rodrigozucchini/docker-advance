const express = require("express");

const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hola desde una imagen con RUN y scripts optimizados!");
});

const server = app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});

// Si esta señal nunca llega (porque quedó un proceso intermedio en el medio,
// ver README), Docker espera el timeout completo y mata todo con SIGKILL.
process.on("SIGTERM", () => {
  console.log("SIGTERM recibido, cerrando el servidor prolijamente...");
  server.close(() => process.exit(0));
});
