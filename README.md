# Portfolio — Marc Muntané Clarà

Portfolio trilingüe orientado a mostrar trabajo verificable con una lectura corta.

## Trabajo seleccionado

- **Rutia** (Máster IA & Big Data, proyecto 1, en equipo): planificador de reparto en frío; 133 pedidos en 46 rutas con 10 camiones. [Demo](https://marcmunta.github.io/Proyecto-1/) · [código](https://github.com/MarcMunta/Proyecto-1).
- **¿Dónde construir un CPD?** (Máster IA & Big Data, proyecto 3, en equipo): viabilidad de centros de datos en las 52 provincias. [Demo](https://marcmunta.github.io/Proyecto-3/) · [código](https://github.com/MarcMunta/Proyecto-3).
- **Klime:** storefront editorial React/TypeScript con catálogo, variantes, cesta y base Supabase. [Demo](https://marcmunta.github.io/Klime/).

Cada caso resume aportación, evidencia y enlaces útiles. El contenido está disponible en español, catalán e inglés.

## Stack del portfolio

- Next.js 15 y React 19, CSS propio.
- Identidad ASCII “del ruido a la forma”: una sola nube de 14.000 puntos (7.000 en móvil) en WebGL (three.js) detrás de toda la página que se convierte en cada figura: el autorretrato, las rutas de Rutia, el mapa CPD, la prenda de Klime, una previsión con su banda de incertidumbre, la hélice de la trayectoria y la firma MM.
- El campo se dibuja en tres pasadas: puntos a un buffer de densidad y dirección, una pasada por celda que elige el glifo (rampa de tono medida en la fuente, líneas `-/|\` donde los puntos llevan una dirección, dígitos bajo la lente) y el estampado final desde un atlas de glifos.
- El retrato sale de la foto real con `scripts/gen_portrait.py` (tono local, máscara del sujeto y bordes); con el cursor, la lente lo lee como datos y revela el color de la foto.
- Schibsted Grotesk y JetBrains Mono mediante `next/font`; GSAP para los títulos que se decodifican y el scroll.
- Respeta `prefers-reduced-motion` y se puede pausar; sin WebGL los escenarios se recogen y la página queda con sus capturas reales.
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
