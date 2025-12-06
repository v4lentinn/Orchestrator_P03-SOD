// orchestrator/routes/orchestratorRoutes.js
const express = require("express");
const router = express.Router();

// Importamos el controlador que acabamos de crear
const orchestratorController = require("../controllers/orchestratorController");

// Definimos las rutas apuntando a las funciones del controlador
router.get("/health", orchestratorController.health);
router.post("/run", orchestratorController.run);

module.exports = router;