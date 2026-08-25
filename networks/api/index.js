const express = require("express");

const app = express();
const port = 4000;

app.get("/", (req, res) => {
  res.json({ mensaje: "Hola, soy el servicio api" });
});

app.listen(port, () => {
  console.log(`api escuchando en el puerto ${port}`);
});
