const express = require("express");

const app = express();
const port = 3000;

// "api" es el nombre del servicio/contenedor, no una IP. Docker lo resuelve
// solo si "web" y "api" están en la misma red custom.
app.get("/", async (req, res) => {
  try {
    const r = await fetch("http://api:4000");
    const data = await r.json();
    res.json({ web: "Hola, soy el servicio web", api_dice: data.mensaje });
  } catch (err) {
    res.status(500).json({ error: "No puedo llegar a 'api': " + err.message });
  }
});

app.listen(port, () => {
  console.log(`web escuchando en el puerto ${port}`);
});
