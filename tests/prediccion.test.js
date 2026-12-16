import assert from "node:assert/strict";
import { test } from "node:test";
import { golesEsperados, predecir } from "../js/prediccion.js";

const iguales = { fuerzaLocal: 1500, fuerzaVisitante: 1500, conLocalia: true };
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} debería ser ${b}`);

test("las probabilidades suman 1 en todo el rango de los controles", () => {
  for (const fuerzaLocal of [1300, 1500, 1700]) {
    for (const fuerzaVisitante of [1300, 1500, 1700]) {
      const { local, empate, visitante, marcadores } = predecir({ ...iguales, fuerzaLocal, fuerzaVisitante });
      cerca(local + empate + visitante, 1);
      assert.ok(marcadores.flat().every((p) => p >= 0));
    }
  }
});

test("sin localía, dos equipos iguales tienen la misma probabilidad", () => {
  const { local, visitante } = predecir({ ...iguales, conLocalia: false });
  cerca(local, visitante);
});

test("con localía, el local es favorito entre equipos iguales", () => {
  const { local, visitante } = predecir(iguales);
  assert.ok(local > visitante);
});

test("más fuerza da más probabilidad de ganar", () => {
  const { local } = predecir({ ...iguales, fuerzaLocal: 1600 });
  assert.ok(local > predecir(iguales).local);
});

test("Dixon-Coles da más empates que Poisson solo", () => {
  const { local, visitante } = golesEsperados(iguales);
  let sinCorreccion = 0;
  let p = Math.exp(-local - visitante);
  for (let k = 0; k < 20; k++) {
    sinCorreccion += p;
    p *= (local * visitante) / (k + 1) ** 2;
  }
  assert.ok(predecir(iguales).empate > sinCorreccion);
});
