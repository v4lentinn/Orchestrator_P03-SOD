require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();

const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Importamos las rutas (que crearemos ahora)
const orchestratorRoutes = require("./routes/orchestratorRoutes");
app.use("/", orchestratorRoutes);

app.listen(PORT, () => {
  console.log(`[ORCHESTRATOR] Escuchando en el puerto ${PORT}`);
});