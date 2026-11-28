// Revisión determinista: ¿la decisión coincide con la esperada?
module.exports = (output, context) => {
  let r;
  try { r = JSON.parse(output); } catch { return { pass: false, score: 0, reason: "La salida no es JSON" }; }
  const esperado = context.vars.esperado;
  const obtenido = String(r.decision || "").toLowerCase().trim();
  const pass = obtenido === esperado;
  return { pass, score: pass ? 1 : 0, reason: pass ? `Decide ${obtenido}, como se esperaba` : `Esperaba ${esperado}, decidió ${obtenido}: ${r.motivo || ""}` };
};
