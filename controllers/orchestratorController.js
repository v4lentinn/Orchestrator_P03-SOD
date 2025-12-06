// orchestrator/controllers/orchestratorController.js
// (No hace falta importar express aquí, solo la lógica pura)

// 1. Las variables se mueven aquí porque es quien las usa
const ACQUIRE_URL = process.env.ACQUIRE_URL || "http://acquire:3001";
const PREDICT_URL = process.env.PREDICT_URL || "http://predict:3002";

// 2. La función Health (muy simple)
function health(req, res) {
  res.json({ status: "ok", service: "orchestrator" });
}

// 3. La función Run (La lógica potente que tenías en el router)
async function run(req, res) {
  try {
    console.log("[ORCHESTRATOR] Iniciando flujo de ejecución...");

    // --- PASO 1: ACQUIRE ---
    console.log(`-> Llamando a Acquire (${ACQUIRE_URL}/data)...`);
    const acquireRes = await fetch(`${ACQUIRE_URL}/data`, { method: "POST" });

    if (!acquireRes.ok) {
      throw new Error(`Error en Acquire: ${acquireRes.statusText}`);
    }

    const acquireData = await acquireRes.json();
    if (!acquireData.features || !acquireData.dataId) {
      throw new Error("Respuesta de Acquire inválida (faltan features o dataId)");
    }
    console.log("<- Datos recibidos de Acquire:", acquireData.dataId);


    // --- PASO 2: PREDICT ---
    console.log(`-> Llamando a Predict (${PREDICT_URL}/predict)...`);
    
    const predictBody = {
      features: acquireData.features,
      meta: {
        featureCount: 7,
        dataId: acquireData.dataId,
        source: "orchestrator",
        correlationId: crypto.randomUUID() // Borra esto si te da error en Node < 19
      }
    };

    const predictRes = await fetch(`${PREDICT_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(predictBody)
    });

    if (!predictRes.ok) {
      throw new Error(`Error en Predict: ${predictRes.statusText}`);
    }

    const predictData = await predictRes.json();
    console.log("<- Predicción recibida:", predictData.prediction);


    // --- PASO 3: RESPUESTA ---
    const responsePayload = {
      dataId: acquireData.dataId,
      predictionId: predictData.predictionId,
      prediction: predictData.prediction,
      timestamp: predictData.timestamp
    };

    res.json(responsePayload);

  } catch (error) {
    console.error("[ORCHESTRATOR] Error:", error.message);
    res.status(502).json({ error: "Bad Gateway / Error en el flujo", details: error.message });
  }
}

// Exportamos las funciones para que el router las pueda usar
module.exports = { health, run };