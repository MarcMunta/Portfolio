// Each project owns one figure of the field (its `id` is the form key) and a
// few figures from its README, set large next to it.
const PROJECT_BASE = {
  rutia: {
    id: 'rutia',
    sheet: '2.1',
    ink: 'red',
    pictogram: 'truck',
    year: '2026',
    master: true,
    image: 'images/projects/rutia-routes.webp',
    imageWidth: 1600,
    imageHeight: 1055,
    detailImage: 'images/projects/rutia-plan.webp',
    detailWidth: 1440,
    detailHeight: 590,
    tags: ['Python', 'FastAPI', 'DuckDB', 'React', 'TypeScript', 'OSRM'],
    demoUrl: 'https://marcmunta.github.io/Proyecto-1/',
    repoLinks: [{ label: 'GitHub', url: 'https://github.com/MarcMunta/Proyecto-1' }],
  },
  cpd: {
    id: 'cpd',
    sheet: '2.2',
    ink: 'yellow',
    pictogram: 'datacenter',
    year: '2026',
    master: true,
    image: 'images/projects/cpd-map.webp',
    imageWidth: 1440,
    imageHeight: 900,
    tags: ['Python', 'DuckDB', 'Previsión', 'React', 'MapLibre', 'REData'],
    demoUrl: 'https://marcmunta.github.io/Proyecto-3/',
    repoLinks: [{ label: 'GitHub', url: 'https://github.com/MarcMunta/Proyecto-3' }],
  },
  klime: {
    id: 'klime',
    sheet: '2.3',
    ink: 'blue',
    pictogram: 'garment',
    year: '2026',
    image: 'images/projects/klime-cover.webp',
    imageWidth: 1672,
    imageHeight: 941,
    tags: ['React 19', 'TypeScript', 'Supabase', 'Product design'],
    demoUrl: 'https://marcmunta.github.io/Klime/',
  },
};

const PROJECT_ORDER = ['rutia', 'cpd', 'klime'];

const PROJECT_COPY = {
  es: {
    rutia: {
      facts: [
        { value: '46', label: 'rutas' },
        { value: '10', label: 'camiones' },
        { value: '−59,4 %', label: 'coste' },
      ],
      title: 'Rutia',
      shortTitle: 'Rutia',
      category: 'Logística · optimización de rutas',
      status: 'Máster IA & Big Data · Proyecto 1',
      role: 'Proyecto de equipo: limpieza de la base de datos, modelo de planificación, API y web',
      summary:
        'Planificador de reparto en frío para una distribuidora de comida perecedera. Convierte su base de datos en un plan de producción, rutas por carretera y el seguimiento de cada camión hasta la entrega.',
      highlights: [
        '133 pedidos en 46 rutas con 10 camiones: 59,4 % menos coste que un viaje por pedido y 82 t menos de CO₂.',
        'Ahorros de Clarke-Wright y búsqueda local con frescura mínima, carreteras reales (OSRM) y normas de conducción CE 561/2006.',
        'Comparado con otros 5 métodos en 30 escenarios: gana en 29 (Friedman χ² = 139,8). Web en español, catalán e inglés.',
      ],
      imageAlt: 'Mapa de Rutia con la ruta R-01 de Mataró a Sevilla y Huelva y la lista de paradas',
      detailAlt: 'Registro de salidas de Rutia: cada camión es un canal y cada ruta un trazo a escala',
    },
    cpd: {
      facts: [
        { value: '52', label: 'provincias' },
        { value: '4', label: 'tipos de CPD' },
        { value: '5–300', label: 'MW' },
      ],
      title: '¿Dónde construir un CPD?',
      shortTitle: 'Mapa CPD',
      category: 'Datos · IA · energía',
      status: 'Máster IA & Big Data · Proyecto 3',
      role: 'Proyecto de equipo: ingesta de datos públicos, modelos de previsión, scoring y mapa web',
      summary:
        'Sistema de apoyo a la decisión que evalúa dónde instalar un centro de datos en España: viabilidad, rentabilidad y motivos por provincia, con el precio de la luz y el tiempo en directo.',
      highlights: [
        '52 provincias simuladas con datos reales: clima, precio de la luz, agua, red eléctrica y latencia, hasta VAN, ROI y recuperación.',
        'Cuatro tipos de CPD, de Edge (5 MW) a campus de IA (300 MW); el mapa, la lista y la ficha cambian con cada uno.',
        'Python y DuckDB con capas Bronze, Silver y Gold; mapa en React, TypeScript y MapLibre con REData y Open-Meteo en vivo.',
      ],
      imageAlt: 'Mapa de España coloreado por idoneidad para instalar un CPD, con el panel de provincias',
    },
    klime: {
      facts: [
        { value: '10', label: 'prendas' },
        { value: '3', label: 'idiomas' },
        { value: '2', label: 'temas' },
      ],
      title: 'Klime',
      shortTitle: 'Klime',
      category: 'Producto · e-commerce',
      status: 'Prototipo publicado',
      role: 'Diseño de producto, frontend y arquitectura de lanzamiento',
      summary:
        'Storefront editorial para una marca de básicos urbanos, construido como producto usable y preparado para evolucionar a comercio real.',
      highlights: [
        'Catálogo de 10 prendas con variantes, talla, favoritos, cesta y checkout demo persistentes.',
        'ES, CA y EN; tema claro y oscuro, cuenta Supabase preparada y comunidad de producto.',
        'Publicado en GitHub Pages con typecheck, build y flujo responsive validados.',
      ],
      imageAlt: 'Portada editorial de la tienda Klime',
    },
  },
  ca: {
    rutia: {
      facts: [
        { value: '46', label: 'rutes' },
        { value: '10', label: 'camions' },
        { value: '−59,4 %', label: 'cost' },
      ],
      title: 'Rutia',
      shortTitle: 'Rutia',
      category: 'Logística · optimització de rutes',
      status: 'Màster IA & Big Data · Projecte 1',
      role: 'Projecte d’equip: neteja de la base de dades, model de planificació, API i web',
      summary:
        'Planificador de repartiment en fred per a una distribuïdora de menjar perible. Converteix la seva base de dades en un pla de producció, rutes per carretera i el seguiment de cada camió fins a l’entrega.',
      highlights: [
        '133 comandes en 46 rutes amb 10 camions: un 59,4 % menys de cost que un viatge per comanda i 82 t menys de CO₂.',
        'Estalvis de Clarke-Wright i cerca local amb frescor mínima, carreteres reals (OSRM) i normes de conducció CE 561/2006.',
        'Comparat amb 5 mètodes més en 30 escenaris: guanya en 29 (Friedman χ² = 139,8). Web en castellà, català i anglès.',
      ],
      imageAlt: 'Mapa de Rutia amb la ruta R-01 de Mataró a Sevilla i Huelva i la llista de parades',
      detailAlt: 'Registre de sortides de Rutia: cada camió és un canal i cada ruta un traç a escala',
    },
    cpd: {
      facts: [
        { value: '52', label: 'províncies' },
        { value: '4', label: 'tipus de CPD' },
        { value: '5–300', label: 'MW' },
      ],
      title: 'On construir un CPD?',
      shortTitle: 'Mapa CPD',
      category: 'Dades · IA · energia',
      status: 'Màster IA & Big Data · Projecte 3',
      role: 'Projecte d’equip: ingesta de dades públiques, models de previsió, scoring i mapa web',
      summary:
        'Sistema de suport a la decisió que avalua on instal·lar un centre de dades a Espanya: viabilitat, rendibilitat i motius per província, amb el preu de la llum i el temps en directe.',
      highlights: [
        '52 províncies simulades amb dades reals: clima, preu de la llum, aigua, xarxa elèctrica i latència, fins al VAN, el ROI i la recuperació.',
        'Quatre tipus de CPD, d’Edge (5 MW) a campus d’IA (300 MW); el mapa, la llista i la fitxa canvien amb cadascun.',
        'Python i DuckDB amb capes Bronze, Silver i Gold; mapa en React, TypeScript i MapLibre amb REData i Open-Meteo en viu.',
      ],
      imageAlt: 'Mapa d’Espanya pintat per idoneïtat per instal·lar un CPD, amb el panell de províncies',
    },
    klime: {
      facts: [
        { value: '10', label: 'peces' },
        { value: '3', label: 'idiomes' },
        { value: '2', label: 'temes' },
      ],
      title: 'Klime',
      shortTitle: 'Klime',
      category: 'Producte · e-commerce',
      status: 'Prototip publicat',
      role: 'Disseny de producte, frontend i arquitectura de llançament',
      summary:
        'Storefront editorial per a una marca de bàsics urbans, construït com un producte usable i preparat per evolucionar a comerç real.',
      highlights: [
        'Catàleg de 10 peces amb variants, talla, favorits, cistella i checkout demo persistents.',
        'ES, CA i EN; tema clar i fosc, compte Supabase preparat i comunitat de producte.',
        'Publicat a GitHub Pages amb typecheck, build i flux responsive validats.',
      ],
      imageAlt: 'Portada editorial de la botiga Klime',
    },
  },
  en: {
    rutia: {
      facts: [
        { value: '46', label: 'routes' },
        { value: '10', label: 'trucks' },
        { value: '−59.4%', label: 'cost' },
      ],
      title: 'Rutia',
      shortTitle: 'Rutia',
      category: 'Logistics · route optimisation',
      status: 'AI & Big Data Master’s · Project 1',
      role: 'Team project: database cleaning, planning model, API, and web app',
      summary:
        'A cold-chain delivery planner for a perishable-food distributor. It turns the company database into a production schedule, road routes, and the follow-up of every truck until delivery.',
      highlights: [
        '133 orders in 46 routes with 10 trucks: 59.4% lower cost than one trip per order and 82 t less CO₂.',
        'Clarke-Wright savings and local search with minimum freshness, real roads (OSRM), and EU driving rules 561/2006.',
        'Benchmarked against 5 other methods in 30 scenarios: wins 29 (Friedman χ² = 139.8). Web app in Spanish, Catalan, and English.',
      ],
      imageAlt: 'Rutia map showing route R-01 from Mataró to Seville and Huelva with its list of stops',
      detailAlt: 'Rutia departure log: each truck is a lane and each route a stroke drawn to scale',
    },
    cpd: {
      facts: [
        { value: '52', label: 'provinces' },
        { value: '4', label: 'data-centre types' },
        { value: '5–300', label: 'MW' },
      ],
      title: 'Where to build a data centre?',
      shortTitle: 'Data-centre map',
      category: 'Data · AI · energy',
      status: 'AI & Big Data Master’s · Project 3',
      role: 'Team project: public-data ingestion, forecasting models, scoring, and web map',
      summary:
        'A decision-support system that evaluates where to build a data centre in Spain: feasibility, profitability, and reasons per province, with live electricity prices and weather.',
      highlights: [
        '52 provinces simulated with real data: climate, electricity price, water, grid, and latency, through to NPV, ROI, and payback.',
        'Four data-centre types, from Edge (5 MW) to an AI campus (300 MW); the map, list, and detail all switch with each one.',
        'Python and DuckDB with Bronze, Silver, and Gold layers; React, TypeScript, and MapLibre map with live REData and Open-Meteo.',
      ],
      imageAlt: 'Map of Spain coloured by suitability for a data centre, with the province panel',
    },
    klime: {
      facts: [
        { value: '10', label: 'garments' },
        { value: '3', label: 'languages' },
        { value: '2', label: 'themes' },
      ],
      title: 'Klime',
      shortTitle: 'Klime',
      category: 'Product · e-commerce',
      status: 'Published prototype',
      role: 'Product design, frontend, and launch architecture',
      summary:
        'An editorial storefront for an urban essentials brand, built as a usable product and ready to evolve into real commerce.',
      highlights: [
        '10-product catalogue with variants, sizing, favourites, cart, and persistent demo checkout.',
        'ES, CA, and EN; light and dark theme, Supabase account foundation, and product community.',
        'Published on GitHub Pages with typecheck, build, and responsive flow validation.',
      ],
      imageAlt: 'Editorial cover of the Klime storefront',
    },
  },
};

export function buildLocalizedProjects(language) {
  const copy = PROJECT_COPY[language] ?? PROJECT_COPY.es;

  return PROJECT_ORDER.map((key) => ({
    ...PROJECT_BASE[key],
    ...copy[key],
  }));
}
