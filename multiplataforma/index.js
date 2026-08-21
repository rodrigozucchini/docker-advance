const express = require("express");

const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send(
    `Hola! Corriendo en plataforma: ${process.env.APP_PLATFORM || "desconocida"} (arch: ${process.arch})`
  );
});

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});
