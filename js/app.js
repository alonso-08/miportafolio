import { predecir } from "./prediccion.js";

const $ = (id) => document.getElementById(id);

// Predictor de marcadores

const GOLES_VISIBLES = 6;
const porciento = (p) => `${Math.round(p * 100)}%`;

function celda(tipo, texto, propiedades = {}) {
  return Object.assign(document.createElement(tipo), { textContent: texto, ...propiedades });
}

function pintarPrediccion() {
  const partido = {
    fuerzaLocal: Number($("fuerza-local").value),
    fuerzaVisitante: Number($("fuerza-visitante").value),
    conLocalia: $("localia").checked,
  };
  $("valor-local").textContent = partido.fuerzaLocal;
  $("valor-visitante").textContent = partido.fuerzaVisitante;

  const { local, empate, visitante, marcadores } = predecir(partido);
  $("reparto").replaceChildren(
    ...Object.entries({ Local: local, Empate: empate, Visitante: visitante }).map(([nombre, p]) => {
      const tramo = document.createElement("div");
      tramo.className = nombre.toLowerCase();
      tramo.style.flexGrow = p;
      tramo.append(celda("strong", porciento(p)), celda("span", nombre));
      return tramo;
    }),
  );

  const visibles = marcadores.slice(0, GOLES_VISIBLES).map((fila) => fila.slice(0, GOLES_VISIBLES));
  const mayor = Math.max(...visibles.flat());
  let masProbable = "";

  const encabezado = document.createElement("tr");
  encabezado.append(celda("td", ""), ...visibles.map((_, j) => celda("th", j, { scope: "col" })));
  const filas = visibles.map((fila, i) => {
    const tr = document.createElement("tr");
    tr.append(celda("th", i, { scope: "row" }));
    fila.forEach((p, j) => {
      const td = celda("td", p < 0.005 ? "<1" : Math.round(p * 100), {
        title: `Local ${i}, visitante ${j}: ${(p * 100).toFixed(1)}%`,
      });
      td.style.setProperty("--peso", `${Math.round((p / mayor) * 100)}%`);
      if (p / mayor > 0.55) td.classList.add("claro");
      if (p === mayor && !masProbable) {
        td.classList.add("mayor");
        masProbable = `${i}-${j}`;
      }
      tr.append(td);
    });
    return tr;
  });
  $("marcadores").replaceChildren(encabezado, ...filas);

  const iguales = partido.fuerzaLocal === partido.fuerzaVisitante;
  $("lectura").textContent = partido.conLocalia
    ? `El marcador más probable es ${masProbable}. Quita la casilla para ver qué pasa sin localía.`
    : iguales
      ? "Sin localía, dos equipos iguales tienen la misma probabilidad. Ese era el sesgo de la versión anterior."
      : `Sin localía, el marcador más probable es ${masProbable}.`;
}

$("predictor").addEventListener("input", pintarPrediccion);
$("predictor").addEventListener("submit", (evento) => evento.preventDefault());
pintarPrediccion();
// Está oculto en el HTML para que no se vea vacío si este archivo no carga.
$("predictor").hidden = false;
// Al aparecer empuja el contenido: se vuelve a la sección del enlace, si la hay.
$(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });

// Consulta del CV

async function iniciarConsultas() {
  const respuesta = await fetch("api/cv.json");
  if (!respuesta.ok) throw new Error(`cv.json respondió ${respuesta.status}`);
  const cv = await respuesta.json();

  const mostrar = (clave) => {
    $("respuesta").textContent = JSON.stringify({ [clave]: cv[clave] }, null, 2);
    $("respuesta").scrollTop = 0;
    for (const boton of $("consultas").children) {
      boton.setAttribute("aria-pressed", String(boton.dataset.clave === clave));
    }
  };

  $("consultas").addEventListener("click", ({ target }) => {
    if (target.dataset.clave) mostrar(target.dataset.clave);
  });
  $("consultas").hidden = false;
  mostrar("proyectos");
}

// Si falla, queda el enlace directo al archivo que ya está en el HTML.
iniciarConsultas().catch((error) => console.error(error));

if (navigator.clipboard) {
  $("copiar").hidden = false;
  $("copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("comando").textContent);
      $("copiar").textContent = "Copiado";
    } catch {
      $("copiar").textContent = "No se pudo copiar";
    }
    setTimeout(() => ($("copiar").textContent = "Copiar"), 2000);
  });
}

// Visor de capturas. Sin JavaScript, cada captura abre su archivo.

document.addEventListener("click", (evento) => {
  const captura = evento.target.closest(".captura");
  if (!captura || evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
  evento.preventDefault();
  const { alt } = captura.querySelector("img");
  $("visor-imagen").src = captura.href;
  $("visor-imagen").alt = alt;
  $("visor-texto").textContent = alt;
  $("visor").showModal();
});
$("visor").addEventListener("click", ({ target }) => {
  if (target === $("visor")) $("visor").close();
});
