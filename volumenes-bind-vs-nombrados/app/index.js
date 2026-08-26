const fs = require("fs");
const express = require("express");

const app = express();
const port = 3000;

// Mismo código, dos carpetas montadas de formas distintas (ver docker-compose.yml):
// - /data/bind    -> bind mount a ./data del host
// - /data/volumen -> named volume gestionado por Docker
const archivoBind = "/data/bind/contador.txt";
const archivoVolumen = "/data/volumen/contador.txt";

function leerYIncrementar(archivo) {
  let valor = 0;
  if (fs.existsSync(archivo)) {
    valor = parseInt(fs.readFileSync(archivo, "utf8"), 10) || 0;
  }
  valor += 1;
  fs.writeFileSync(archivo, String(valor));
  return valor;
}

app.get("/", (req, res) => {
  res.json({
    bind: leerYIncrementar(archivoBind),
    volumen: leerYIncrementar(archivoVolumen),
  });
});

app.listen(port, () => {
  console.log(`Escuchando en el puerto ${port}`);
});
