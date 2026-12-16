# Mi portafolio

<https://alonso-08.github.io/miportafolio/>

Mi portafolio: proyectos, experiencia y una API con mi CV. Es una sola página en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

## Verlo en local

```bash
python3 -m http.server 8000
```

Abre <http://localhost:8000>. Se necesita un servidor porque la página carga módulos y un JSON.

## Qué hay aquí

| Ruta | Contenido |
|---|---|
| `index.html` | Todo el contenido de la página |
| `css/estilos.css` | Estilos |
| `js/prediccion.js` | Modelo de ejemplo, sin tocar la página |
| `js/app.js` | Predictor, visor de capturas y consulta del CV |
| `img/` | Capturas, con los datos internos tapados en la propia imagen |
| `api/cv.json` | Mi CV en JSON |
| `tests/` | Pruebas |

## El predictor

Estima los goles de cada equipo según su fuerza y la ventaja de jugar en casa, calcula cada marcador con Poisson y corrige los más bajos con Dixon-Coles. Es una versión simplificada, con valores de ejemplo, del motor de [Statifa](https://statifa.com).

## La API

```bash
curl https://alonso-08.github.io/miportafolio/api/cv.json
```

Es un archivo estático. Para ver solo los proyectos: `curl -s https://alonso-08.github.io/miportafolio/api/cv.json | jq .proyectos`

## Pruebas

```bash
npm test
```

Revisan el modelo de predicción, que la página y la API digan lo mismo, que los enlaces internos existan y que el único teléfono publicado sea el enlace de WhatsApp.

GitHub Actions las corre en cada cambio y, si pasan, publica la página.
