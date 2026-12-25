# Portfolio — Marc Muntané Clarà

Portfolio trilingüe orientado a mostrar trabajo verificable con una lectura corta.

## Trabajo seleccionado

- **Rutia** (Máster IA & Big Data, proyecto 1, en equipo): planificador de reparto en frío; 133 pedidos en 46 rutas con 10 camiones. [Demo](https://marcmunta.github.io/Proyecto-1/) · [código](https://github.com/MarcMunta/Proyecto-1).
- **¿Dónde construir un CPD?** (Máster IA & Big Data, proyecto 3, en equipo): viabilidad de centros de datos en las 52 provincias. [Demo](https://marcmunta.github.io/Proyecto-3/) · [código](https://github.com/MarcMunta/Proyecto-3).
- **Klime:** storefront editorial React/TypeScript con catálogo, variantes, cesta y base Supabase. [Demo](https://marcmunta.github.io/Klime/).

Cada caso resume aportación, evidencia y enlaces útiles. El contenido está disponible en español, catalán e inglés.

## Stack del portfolio

- Next.js 15 y React 19, CSS propio.
- Identidad «Plano secuencia»: la página es un solo plano impreso con caracteres ASCII y el scroll mueve la cámara. Entra por el ojo del retrato, pasa por una red neuronal, las rutas de Rutia, el mapa de centros de datos, una interfaz, la sudadera de Klime y un arco, y vuelve a salir al retrato.
- El motor está en `src/lib/film/`: three.js dibuja cada escena en 3D y dos pasadas en WebGL2 eligen, celda a celda, el carácter que más se parece a su forma. Cada escena tiene su archivo en `src/lib/film/scenes/`. El retrato y la sudadera salen de fotos (`scripts/gen_sheets.py`); las rutas y los municipios, de los datos de los proyectos (`scripts/gen_plot.py`). El relieve de España, la red y la interfaz son ilustraciones.
- «Pregúntale a mi portfolio» usa una red de atención de 51.269 parámetros entrenada desde cero en `scripts/ask/`. Elige entre respuestas ya escritas y enseña cuánto pesó cada palabra. Acierta 58 de 64 preguntas que nunca había visto. Funciona en el navegador y no envía nada.
- Mona Sans variable mediante `next/font`; JetBrains Mono solo para los caracteres del plano.
- Respeta `prefers-reduced-motion` y se puede pausar; sin WebGL la portada enseña la foto y las secciones quedan con su color de fondo.
- CV dual: el diseño de Canva para lectura humana y una versión ATS de una columna, con los mismos datos, para procesos de selección.
- Selector accesible, previsualizaciones reales y packs trilingües ES/CA/EN sin alterar los colores del documento.
- Export estático para GitHub Pages.

## Desarrollo

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd run cv:build
npm.cmd run cv:verify
npm.cmd run build
npm.cmd run dev
```

Para volver a entrenar la red (Python con PyTorch, en CPU, de 1 a 3 minutos):

```powershell
python scripts/ask/train.py
```

La app local abre en `http://localhost:3000`. La versión publicada vive en <https://marcmunta.github.io/Portfolio/>.

La generación del CV usa Python (`scripts/requirements-cv.txt`). La edición visual se diseña en Canva: `python scripts/generate_cv.py --canva <PDF exportado>` separa sus páginas en `output/pdf`. `cv:build` dibuja la edición ATS, crea los dos packs trilingües y actualiza las previsualizaciones. Los textos de la edición ATS están en `COPY`, dentro de ese script; `cv:verify` comprueba que las dos ediciones dicen lo mismo, el tamaño A4, el orden de lectura, los enlaces y que lo publicado está al día.

## Contenido estructurado

- `public/llms.txt`: resumen breve para modelos de lenguaje.
- `public/candidate-profile.json`: perfil y proyectos en JSON.
- `src/app/layout.tsx`: metadatos y JSON-LD.

## Contacto

- [GitHub](https://github.com/MarcMunta)
- [LinkedIn](https://www.linkedin.com/in/marc-muntan%C3%A9-clar%C3%A0-ab6a0a276/)
- [Email](mailto:marcmclara@gmail.com)
