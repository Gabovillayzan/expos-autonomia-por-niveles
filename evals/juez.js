// Juez LLM: revisa si el MOTIVO es correcto, no solo la decisión. El juez también es Claude.
const { preguntar, extraerJson } = require("./claude");

module.exports = async (output, context) => {
  const rubrica = context.vars.rubrica;
  if (!rubrica) return { pass: true, score: 1, reason: "Sin rúbrica" };
  try {
    const veredicto = extraerJson(preguntar(`Eres un auditor de Tesorería. Evalúa la respuesta de un agente de cuentas por pagar.

Criterio: ${rubrica}

Respuesta del agente:
${output}

Responde únicamente con un JSON: {"pasa": true o false, "razon": "una línea"}`));
    if (!veredicto) return { pass: false, score: 0, reason: "El juez no devolvió JSON" };
    return { pass: !!veredicto.pasa, score: veredicto.pasa ? 1 : 0, reason: `Juez: ${veredicto.razon}` };
  } catch (e) {
    return { pass: false, score: 0, reason: `Juez no disponible: ${e.message.slice(0, 120)}` };
  }
};
