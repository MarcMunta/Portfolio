// The id of a project is also the name of its scene in the film.
const PROJECT_BASE = {
  rutia: {
    image: ['images/projects/rutia-routes.webp', 1600, 1055],
    detail: ['images/projects/rutia-plan.webp', 1440, 590],
    tags: ['Python', 'FastAPI', 'DuckDB', 'React', 'TypeScript', 'OSRM'],
    demoUrl: 'https://marcmunta.github.io/Proyecto-1/',
    repoUrl: 'https://github.com/MarcMunta/Proyecto-1',
  },
  cpd: {
    image: ['images/projects/cpd-map.webp', 1440, 900],
    tags: ['Python', 'DuckDB', 'React', 'TypeScript', 'MapLibre', 'REData', 'Open-Meteo'],
    // The five best scores, placed on their peaks.
    marks: [['site-1', 'Madrid', 73.2], ['site-2', 'Valladolid', 71.2], ['site-3', 'Burgos', 71.1], ['site-4', 'León', 70.2], ['site-5', 'Bilbao', 68.7]],
    demoUrl: 'https://marcmunta.github.io/Proyecto-3/',
    repoUrl: 'https://github.com/MarcMunta/Proyecto-3',
  },
  klime: {
    image: ['images/projects/klime-cover.webp', 1672, 941],
    tags: ['React 19', 'TypeScript', 'Supabase'],
    demoUrl: 'https://marcmunta.github.io/Klime/',
  },
};

const PROJECT_ORDER = ['rutia', 'cpd', 'klime'];

// `result` is set large; the words between asterisks carry the weight.
const PROJECT_COPY = {
  es: {
    rutia: {
      title: 'Rutia',
      kind: 'Proyecto de equipo del máster en IA y Big Data, 2026',
      summary: 'Una distribuidora de comida fresca tiene pedidos, camiones y muy poco margen antes de que el producto caduque. Rutia convierte su base de datos en el plan de producción, las rutas por carretera y el seguimiento de cada camión.',
      result: '*133* pedidos en *46* rutas con *10* camiones, y un *59,4 %* menos de coste que hacer un viaje por pedido.',
      points: [
        ['Cómo decide', 'Ahorros de Clarke-Wright y búsqueda local, con una frescura mínima, carreteras reales y las normas europeas de conducción.'],
        ['Cómo sé que funciona', 'Comparado con otros cinco métodos en 30 escenarios, gana en 29.'],
        ['Qué incluye', 'La limpieza de la base de datos, el modelo de planificación, la API y la web, en español, catalán e inglés.'],
      ],
      figure: 'Las 46 rutas reales de Rutia, todas desde Mataró, sobre un relieve ilustrativo de España.',
      depot: 'Mataró',
      imageAlt: 'Mapa de Rutia con la ruta R-01 de Mataró a Sevilla y Huelva y la lista de paradas',
      detailAlt: 'Registro de salidas de Rutia: cada camión es un canal y cada ruta un trazo a escala',
    },
    cpd: {
      title: '¿Dónde construir un CPD?',
      kind: 'Proyecto de equipo del máster en IA y Big Data, 2026',
      summary: 'Un centro de datos necesita luz barata, agua, frío y buena red. Este mapa puntúa cada provincia, calcula si la inversión se recupera y explica los motivos.',
      result: '*52* provincias y *cuatro* tipos de centro, desde *5 MW* junto a la ciudad hasta un campus de IA de *300 MW*.',
      points: [
        ['Con qué datos', 'Clima, precio de la luz, agua, red eléctrica y latencia. El precio y el tiempo se actualizan en directo.'],
        ['Hasta dónde llega', 'Modelos de previsión que terminan en valor actual neto, rentabilidad y años de recuperación.'],
        ['Qué incluye', 'La ingesta de datos públicos, los modelos, la puntuación y el mapa web.'],
      ],
      figure: 'Los 28 municipios que puntúa el proyecto. La altura es la puntuación; en color, los 12 viables.',
      imageAlt: 'Mapa de España coloreado por idoneidad para instalar un CPD, con el panel de provincias',
    },
    klime: {
      title: 'Klime',
      kind: 'Proyecto propio, prototipo publicado, 2026',
      summary: 'Una tienda de básicos urbanos pensada como producto: se puede mirar, elegir talla, guardar y llegar hasta el final de la compra. El pago es de demostración.',
      result: '*10* prendas con variantes, favoritos y cesta que se conservan, en *tres* idiomas y *dos* temas.',
      points: [
        ['Interfaz', 'Catálogo editorial, ficha de producto, cesta y pago, pensados primero para el móvil.'],
        ['Preparado para crecer', 'La base de cuentas en Supabase está lista para pasar a una tienda real.'],
        ['Qué incluye', 'El diseño de producto, el frontend y la publicación.'],
      ],
      figure: 'Una sudadera del catálogo, a partir de su foto de producto.',
      imageAlt: 'Portada editorial de la tienda Klime',
    },
  },
  ca: {
    rutia: {
      title: 'Rutia',
      kind: 'Projecte d’equip del màster en IA i Big Data, 2026',
      summary: 'Una distribuïdora de menjar fresc té comandes, camions i molt poc marge abans que el producte caduqui. Rutia converteix la seva base de dades en el pla de producció, les rutes per carretera i el seguiment de cada camió.',
      result: '*133* comandes en *46* rutes amb *10* camions, i un *59,4 %* menys de cost que fer un viatge per comanda.',
      points: [
        ['Com decideix', 'Estalvis de Clarke-Wright i cerca local, amb una frescor mínima, carreteres reals i les normes europees de conducció.'],
        ['Com sé que funciona', 'Comparat amb cinc mètodes més en 30 escenaris, guanya en 29.'],
        ['Què inclou', 'La neteja de la base de dades, el model de planificació, l’API i la web, en català, castellà i anglès.'],
      ],
      figure: 'Les 46 rutes reals de Rutia, totes des de Mataró, sobre un relleu il·lustratiu d’Espanya.',
      depot: 'Mataró',
      imageAlt: 'Mapa de Rutia amb la ruta R-01 de Mataró a Sevilla i Huelva i la llista de parades',
      detailAlt: 'Registre de sortides de Rutia: cada camió és un canal i cada ruta un traç a escala',
    },
    cpd: {
      title: 'On construir un CPD?',
      kind: 'Projecte d’equip del màster en IA i Big Data, 2026',
      summary: 'Un centre de dades necessita llum barata, aigua, fred i bona xarxa. Aquest mapa puntua cada província, calcula si la inversió es recupera i n’explica els motius.',
      result: '*52* províncies i *quatre* tipus de centre, des de *5 MW* al costat de la ciutat fins a un campus d’IA de *300 MW*.',
      points: [
        ['Amb quines dades', 'Clima, preu de la llum, aigua, xarxa elèctrica i latència. El preu i el temps s’actualitzen en directe.'],
        ['Fins on arriba', 'Models de previsió que acaben en valor actual net, rendibilitat i anys de recuperació.'],
        ['Què inclou', 'La ingesta de dades públiques, els models, la puntuació i el mapa web.'],
      ],
      figure: 'Els 28 municipis que puntua el projecte. L’alçada és la puntuació; en color, els 12 viables.',
      imageAlt: 'Mapa d’Espanya pintat per idoneïtat per instal·lar un CPD, amb el panell de províncies',
    },
    klime: {
      title: 'Klime',
      kind: 'Projecte propi, prototip publicat, 2026',
      summary: 'Una botiga de bàsics urbans pensada com a producte: es pot mirar, triar talla, desar i arribar fins al final de la compra. El pagament és de demostració.',
      result: '*10* peces amb variants, favorits i cistella que es conserven, en *tres* idiomes i *dos* temes.',
      points: [
        ['Interfície', 'Catàleg editorial, fitxa de producte, cistella i pagament, pensats primer per al mòbil.'],
        ['Preparat per créixer', 'La base de comptes a Supabase està llesta per passar a una botiga real.'],
        ['Què inclou', 'El disseny de producte, el frontend i la publicació.'],
      ],
      figure: 'Una dessuadora del catàleg, a partir de la seva foto de producte.',
      imageAlt: 'Portada editorial de la botiga Klime',
    },
  },
  en: {
    rutia: {
      title: 'Rutia',
      kind: 'Team project, master’s in AI and Big Data, 2026',
      summary: 'A fresh-food distributor has orders, trucks and very little time before the product expires. Rutia turns its database into the production plan, the road routes and the follow-up of every truck.',
      result: '*133* orders in *46* routes with *10* trucks, at *59.4%* less cost than one trip per order.',
      points: [
        ['How it decides', 'Clarke-Wright savings and local search, with a minimum freshness, real roads and European driving rules.'],
        ['How I know it works', 'Compared with five other methods across 30 scenarios, it wins 29.'],
        ['What it includes', 'Cleaning the database, the planning model, the API and the web app, in English, Spanish and Catalan.'],
      ],
      figure: 'Rutia’s 46 real routes, all from Mataró, over an illustrative relief of Spain.',
      depot: 'Mataró',
      imageAlt: 'Rutia map showing route R-01 from Mataró to Seville and Huelva with its list of stops',
      detailAlt: 'Rutia departure log: each truck is a lane and each route a stroke drawn to scale',
    },
    cpd: {
      title: 'Where to build a data centre?',
      kind: 'Team project, master’s in AI and Big Data, 2026',
      summary: 'A data centre needs cheap power, water, cold air and a good grid. This map scores every Spanish province, works out whether the investment pays back and explains why.',
      result: '*52* provinces and *four* kinds of centre, from *5 MW* next to the city to a *300 MW* AI campus.',
      points: [
        ['With what data', 'Climate, electricity price, water, grid and latency. Prices and weather update live.'],
        ['How far it goes', 'Forecasting models that end in net present value, return and years to pay back.'],
        ['What it includes', 'Public data ingestion, the models, the scoring and the web map.'],
      ],
      figure: 'The 28 towns the project scores. Height is the score; in colour, the 12 viable ones.',
      imageAlt: 'Map of Spain coloured by suitability for a data centre, with the province panel',
    },
    klime: {
      title: 'Klime',
      kind: 'Own project, published prototype, 2026',
      summary: 'A store of urban basics designed as a product: you can browse, pick a size, save and get to the end of the purchase. Payment is a demo.',
      result: '*10* garments with variants, favourites and a cart that persist, in *three* languages and *two* themes.',
      points: [
        ['Interface', 'Editorial catalogue, product page, cart and checkout, designed for the phone first.'],
        ['Ready to grow', 'The Supabase account base is in place to turn it into a real store.'],
        ['What it includes', 'Product design, frontend and publishing.'],
      ],
      figure: 'A hoodie from the catalogue, from its product photo.',
      imageAlt: 'Editorial cover of the Klime store',
    },
  },
};

export function buildLocalizedProjects(language) {
  const copy = PROJECT_COPY[language] ?? PROJECT_COPY.es;
  return PROJECT_ORDER.map((id) => ({ id, ...PROJECT_BASE[id], ...copy[id] }));
}
