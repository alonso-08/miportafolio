// Modelo de ejemplo: goles esperados, Poisson y la corrección de Dixon-Coles.
// Los valores son ilustrativos; no son los parámetros del motor de Statifa.

const GOLES_BASE = 1.35;
const LOCALIA = { local: 1.1, visitante: 0.9 };
const ESCALA_FUERZA = 800;
const RHO = -0.13;
const MAX_GOLES = 10;

export function golesEsperados({ fuerzaLocal, fuerzaVisitante, conLocalia }) {
  const ventaja = Math.exp((fuerzaLocal - fuerzaVisitante) / ESCALA_FUERZA);
  return {
    local: GOLES_BASE * ventaja * (conLocalia ? LOCALIA.local : 1),
    visitante: (GOLES_BASE / ventaja) * (conLocalia ? LOCALIA.visitante : 1),
  };
}

function poisson(esperados, goles) {
  let p = Math.exp(-esperados);
  for (let k = 1; k <= goles; k++) p *= esperados / k;
  return p;
}

// Poisson supone que los goles de ambos equipos son independientes.
// Dixon-Coles corrige los marcadores bajos, donde eso no se cumple.
function dixonColes(i, j, { local, visitante }) {
  if (i === 0 && j === 0) return 1 - local * visitante * RHO;
  if (i === 0 && j === 1) return 1 + local * RHO;
  if (i === 1 && j === 0) return 1 + visitante * RHO;
  if (i === 1 && j === 1) return 1 - RHO;
  return 1;
}

/** Devuelve la probabilidad de cada marcador: marcadores[golesLocal][golesVisitante]. */
export function predecir(partido) {
  const esperados = golesEsperados(partido);
  const marcadores = Array.from({ length: MAX_GOLES }, (_, i) =>
    Array.from(
      { length: MAX_GOLES },
      (_, j) => poisson(esperados.local, i) * poisson(esperados.visitante, j) * dixonColes(i, j, esperados),
    ),
  );
  const total = marcadores.flat().reduce((a, b) => a + b, 0);

  const resultado = { local: 0, empate: 0, visitante: 0, marcadores };
  marcadores.forEach((fila, i) =>
    fila.forEach((p, j) => {
      fila[j] = p / total;
      resultado[i > j ? "local" : i === j ? "empate" : "visitante"] += fila[j];
    }),
  );
  return resultado;
}
