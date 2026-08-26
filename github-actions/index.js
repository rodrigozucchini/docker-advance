const express = require("express");

function crearApp() {
  const app = express();

  app.get("/", (req, res) => {
    res.send("Hola desde una app con CI/CD!");
  });

  app.get("/health", (req, res) => {
    res.status(200).send("ok");
  });

  return app;
}

module.exports = { crearApp };

if (require.main === module) {
  const port = 3000;
  crearApp().listen(port, () => {
    console.log(`Servidor escuchando en el puerto ${port}`);
  });
}
