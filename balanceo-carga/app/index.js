const express = require("express");

const app = express();
const port = 3000;

// INSTANCE_ID lo define cada contenedor en docker-compose.yml, así
// se ve claramente cuál instancia respondió cada request.
const instance = process.env.INSTANCE_ID || "desconocida";

app.get("/", (req, res) => {
  res.json({ mensaje: "Hola!", instancia: instance });
});

app.listen(port, () => {
  console.log(`Instancia ${instance} escuchando en el puerto ${port}`);
});
