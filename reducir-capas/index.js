const express = require("express");

const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hola desde una imagen con pocas capas!");
});

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});
