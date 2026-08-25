const express = require("express");

const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hola desde una imagen lista para produccion!");
});

app.get("/health", (req, res) => {
  res.status(200).send("ok");
});

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});
