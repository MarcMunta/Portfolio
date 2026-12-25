import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Mona_Sans } from "next/font/google";

import "./globals.css";

// One typeface for everything that is read, with its width as well as its
// weight.
const mona = Mona_Sans({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

// Only the film uses this one: its characters are what the scenes are made of.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

const SITE_URL = "https://marcmunta.github.io/Portfolio/";

export const metadata: Metadata = {
  title: "Marc Muntané Clarà | Frontend e IA",
  description:
    "Marc Muntané construye interfaces para que la IA aporte. Tres proyectos que puedes abrir, Rutia, ¿Dónde construir un CPD? y Klime, y una red neuronal que responde sobre él.",
  authors: [{ name: "Marc Muntané Clarà" }],
  creator: "Marc Muntané Clarà",
  robots: { index: true, follow: true },
  alternates: { canonical: SITE_URL },
  keywords: [
    "Marc Muntané",
    "Portfolio",
    "React",
    "TypeScript",
    "Python",
    "Data science",
    "Inteligencia artificial",
    "Big Data",
    "FastAPI",
    "Barcelona",
  ],
  openGraph: {
    title: "Marc Muntané Clarà | Portfolio",
    description:
      "Construyo interfaces para que la IA aporte. Tres proyectos que puedes abrir y una red neuronal a la que preguntar.",
    url: SITE_URL,
    siteName: "Portfolio Marc Muntané",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: `${SITE_URL}images/social/portfolio.png`,
        width: 1200,
        height: 630,
        alt: "Retrato de Marc Muntané Clarà impreso con caracteres ASCII",
      },
    ],
  },
  icons: {
    icon: "favicon.svg",
    shortcut: "favicon.svg",
    apple: "favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1efe9" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0e" },
  ],
};

const selectedWork = [
  {
    "@type": "SoftwareApplication",
    name: "Rutia",
    applicationCategory: "BusinessApplication",
    description:
      "Cold-chain delivery planner for a perishable food distributor: production plan, road routes with driving-time rules, and truck tracking. AI & Big Data Master's team project.",
    url: "https://marcmunta.github.io/Proyecto-1/",
  },
  {
    "@type": "SoftwareApplication",
    name: "¿Dónde construir un CPD?",
    applicationCategory: "BusinessApplication",
    description:
      "Decision-support map that scores every Spanish province for building a data centre, with forecasting models, NPV and ROI, and live electricity prices. AI & Big Data Master's team project.",
    url: "https://marcmunta.github.io/Proyecto-3/",
  },
  {
    "@type": "CreativeWork",
    name: "Klime",
    description:
      "Editorial ecommerce prototype with a multilingual catalogue, persistent cart, product community, and a production-oriented commerce architecture.",
    url: "https://marcmunta.github.io/Klime/",
  },
];

const profileStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}#marc-muntane`,
      name: "Marc Muntané Clarà",
      url: SITE_URL,
      image: `${SITE_URL}images/profile/marc-muntane.jpg`,
      email: "mailto:marcmclara@gmail.com",
      jobTitle: "Junior developer, frontend and AI",
      description:
        "Developer studying the AI & Big Data Master's at STUCOM. Builds interfaces that make AI useful, with React and TypeScript on the interface and Python on data and models.",
      seeks: {
        "@type": "Demand",
        name: "Junior software development opportunity",
      },
      knowsAbout: [
        "Product development",
        "React",
        "TypeScript",
        "Python",
        "Data engineering",
        "Forecasting",
        "Route optimisation",
        "Artificial intelligence",
        "FastAPI",
        "DuckDB",
        "Java",
        "Spring Boot",
        "SQL",
      ],
      alumniOf: {
        "@type": "EducationalOrganization",
        name: "STUCOM",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Barcelona",
          addressCountry: "ES",
        },
      },
      sameAs: [
        "https://github.com/MarcMunta",
        "https://www.linkedin.com/in/marc-muntan%C3%A9-clar%C3%A0-ab6a0a276/",
      ],
      workExample: selectedWork,
      mainEntityOfPage: {
        "@id": `${SITE_URL}#profile-page`,
      },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}#profile-page`,
      url: SITE_URL,
      name: "Marc Muntané Clarà Portfolio",
      about: { "@id": `${SITE_URL}#marc-muntane` },
      description: "Selected software work by Marc Muntané Clarà.",
      inLanguage: ["es", "ca", "en"],
    },
  ],
};

// Runs before first paint: applies the stored theme, or the system one when
// the visitor has not chosen, and turns motion on only when they have not
// asked to reduce it.
const bootScript = `
(function () {
  var root = document.documentElement;
  var theme = null;
  try {
    theme = localStorage.getItem('portfolio-theme');
  } catch (error) {}
  if (theme !== 'light' && theme !== 'dark') {
    try {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (error) {
      theme = 'light';
    }
  }
  root.setAttribute('data-theme', theme);
  try {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.setAttribute('data-motion', 'on');
    }
  } catch (error) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      data-theme="light"
      className={`${mona.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profileStructuredData) }}
        />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
