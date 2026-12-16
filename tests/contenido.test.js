import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");
const html = leer("index.html");
const json = leer("api/cv.json");
const cv = JSON.parse(json);

test("la página y la API cuentan la misma experiencia", () => {
  for (const { empresa, puesto, inicio, fin } of cv.experiencia) {
    const empleo = html.split("<li>").find((bloque) => bloque.includes(`<h3>${empresa}</h3>`));
    assert.ok(empleo, `Falta ${empresa} en la página`);
    assert.ok(empleo.includes(puesto), `El puesto en ${empresa} no coincide`);
    assert.ok(empleo.includes(`${inicio} - ${fin}`), `Los años en ${empresa} no coinciden`);
  }
});

test("la página y la API muestran los mismos proyectos y sistemas", () => {
  const titulos = (clase, nivel) =>
    html
      .split("<article")
      .slice(1)
      .filter((bloque) => bloque.startsWith(` class="${clase}`))
      .map((bloque) => bloque.match(new RegExp(`<h${nivel}>(.+?)</h${nivel}>`))[1]);
  assert.deepEqual(titulos("proyecto", 2), cv.proyectos.map(({ nombre }) => nombre));
  assert.deepEqual(titulos("sistema", 3), cv.sistemas.map(({ nombre }) => nombre));
});

test("cada imagen tiene medidas y texto alternativo", () => {
  for (const [imagen] of html.matchAll(/<img (?!id="visor)[^>]+>/g)) {
    assert.match(imagen, /width="\d+" height="\d+" alt="[^"]+"/);
  }
});

test("los enlaces internos existen", () => {
  for (const [, destino] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(destino)) continue;
    if (destino.startsWith("#")) {
      assert.ok(html.includes(`id="${destino.slice(1)}"`), `No existe la sección ${destino}`);
    } else {
      assert.ok(existsSync(new URL(`../${destino}`, import.meta.url)), `No existe ${destino}`);
    }
  }
});

test("el único teléfono publicado es el enlace de WhatsApp", () => {
  for (const texto of [html, json]) {
    const numeros = [...texto.matchAll(/wa\.me\/(\d+)/g)].map(([, numero]) => numero);
    assert.deepEqual([...new Set(numeros)], ["523325726091"]);
    assert.doesNotMatch(texto, /\+52|\b\d{2}[ -]?\d{4}[ -]?\d{4}\b/);
  }
});
