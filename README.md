# Portfolio — Marc Muntané Clarà

Portfolio trilingüe orientado a mostrar trabajo verificable con una lectura corta.

## Trabajo seleccionado

- **Rutia** (Máster IA & Big Data, proyecto 1, en equipo): planificador de reparto en frío; 133 pedidos en 46 rutas con 10 camiones. [Demo](https://marcmunta.github.io/Proyecto-1/) · [código](https://github.com/MarcMunta/Proyecto-1).
- **¿Dónde construir un CPD?** (Máster IA & Big Data, proyecto 3, en equipo): viabilidad de centros de datos en las 52 provincias. [Demo](https://marcmunta.github.io/Proyecto-3/) · [código](https://github.com/MarcMunta/Proyecto-3).
- **Klime:** storefront editorial React/TypeScript con catálogo, variantes, cesta y base Supabase. [Demo](https://marcmunta.github.io/Klime/).

Cada caso resume aportación, evidencia y enlaces útiles. El contenido está disponible en español, catalán e inglés.

## Stack del portfolio

- Next.js 15 y React 19, CSS propio.
- Identidad «Dos tintas»: una serie de carteles sobre papel de color. En cada uno, una escena 3D iluminada (three.js) se imprime como texto en dos tintas, una oscura para las sombras y otra clara para las luces.
- El motor (`src/lib/ascii/engine.js`) trabaja en tres pasadas: renderiza la figura a 4x6 píxeles por carácter, elige para cada celda la tinta y el carácter ASCII cuya forma más se parece a lo que tiene detrás, y estampa el resultado desde un atlas de JetBrains Mono.
- Figuras (`src/lib/ascii/figures/`): el retrato y la sudadera de Klime salen de fotos con relieve (`scripts/gen_sheets.py`); las rutas de Rutia y los municipios del mapa CPD, de los datos de los proyectos (`scripts/gen_plot.py`). El relieve de España y las series de «Datos» son ilustrativos.
- Special Gothic Expanded One, Schibsted Grotesk y JetBrains Mono mediante `next/font`.
- Respeta `prefers-reduced-motion` y se puede pausar; sin WebGL la portada enseña el retrato impreso y el resto de figuras se recogen.
- CV dual: los tres diseños Canva originales para lectura humana y una versión ATS de una columna para procesos de selección.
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

La app local abre en `http://localhost:3000`. La versión publicada vive en <https://marcmunta.github.io/Portfolio/>.

La generación del CV usa Python. Los tres Canva de `E:\Cole\Currículum` son las fuentes maestras de la edición visual y nunca se sobrescriben; `cv:build` los copia, genera la edición ATS, crea ambos packs trilingües y actualiza las previsualizaciones. `cv:verify` comprueba A4, fidelidad a los Canva, lectura ATS, enlaces y sincronización pública.

## Contenido estructurado

- `public/llms.txt`: resumen breve para modelos de lenguaje.
- `public/candidate-profile.json`: perfil y proyectos en JSON.
- `src/app/layout.tsx`: metadatos y JSON-LD.

## Contacto

- [GitHub](https://github.com/MarcMunta)
- [LinkedIn](https://www.linkedin.com/in/marc-muntan%C3%A9-clar%C3%A0-ab6a0a276/)
- [Email](mailto:marcmclara@gmail.com)
