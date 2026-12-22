import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Schibsted_Grotesk, Special_Gothic_Expanded_One } from "next/font/google";

import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

// Headings are solid slabs, the opposite of the fine grain of the figures.
const specialGothic = Special_Gothic_Expanded_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

// JetBrains Mono is the type the field prints with; the page only uses it for
// captions and data.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://marcmunta.github.io/Portfolio/";

export const metadata: Metadata = {
  title: "Marc Muntané Clarà | Producto, datos e IA",
  description:
    "Portfolio de Marc Muntané: Rutia, ¿Dónde construir un CPD? y Klime. Software que se puede abrir y probar, con React y TypeScript, Python y datos, e IA aplicada.",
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
      "Tres aplicaciones que puedes abrir: Rutia, ¿Dónde construir un CPD? y Klime.",
    url: SITE_URL,
    siteName: "Portfolio Marc Muntané",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: `${SITE_URL}images/social/portfolio.png`,
        width: 1200,
        height: 630,
        alt: "Marc Muntané Clarà: autorretrato impreso en caracteres ASCII",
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
    { media: "(prefers-color-scheme: light)", color: "#F04A1D" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0A" },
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
      jobTitle: "Junior developer · product, data and AI",
      description:
        "Developer studying the AI & Big Data Master's at STUCOM. Builds software you can open and try: React and TypeScript interfaces, Python data models, and Java Spring Boot backends.",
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
      className={`${schibsted.variable} ${specialGothic.variable} ${jetbrainsMono.variable}`}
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
