const express = require("express");

const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.send("Hola! Build hecho el: " + (process.env.BUILD_DATE || "sin dato"));
});

app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
});
