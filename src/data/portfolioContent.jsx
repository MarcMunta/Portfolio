import { ASK } from './content/ask';
import { ca } from './content/ca';
import { en } from './content/en';
import { es } from './content/es';
import { buildLocalizedProjects } from './portfolioProjects';

export const LANGUAGE_OPTIONS = [
  { code: 'ca', label: 'Català' },
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
];

export const CONTENT_BY_LANGUAGE = Object.fromEntries(
  Object.entries({ es, ca, en }).map(([language, content]) => [
    language,
    { ...content, language, ask: ASK[language], projects: buildLocalizedProjects(language) },
  ])
);
