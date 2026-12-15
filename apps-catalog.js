// Catalogue unique de la famille d'applications miss-*/mister-*.
//
// Données PURES (aucune dépendance React) : importable depuis les apps, les
// scripts ou les tests Node. Le composant de présentation est
// `@mister-guiiug/dev-pwa-config/react` → `FamilyApps`, et la vitrine du
// showroom (`showroom/apps.js`) en est un miroir généré.
//
// Trois axes décrivent chaque app, et ils n'ont PAS le même statut :
//   - `maturity` et `category` sont ÉDITORIAUX, saisis à la main. Ils reflètent
//     un choix, pas la version npm ni un champ du package.json ;
//   - `backend` est RELEVÉ dans le code des apps (section « Stack » du
//     showroom). Il est absent quand il n'a pas été relevé — mieux vaut un
//     filtre qui affiche « non relevé » qu'une donnée inventée ;
//   - `platform` distingue les PWA hébergées, l'application desktop et les
//     extensions Firefox.
//
// `category` et `backend` sont des identifiants ASCII stables : les libellés
// affichés vivent côté présentation, ce qui les rend traduisibles. Le `name` et
// la `description` restent en français, langue de référence de la famille ;
// `descriptionEn` en est la traduction, OBLIGATOIRE : le hub sert une page
// anglaise, et une app sans elle y paraissait en français. Elle vivait dans le
// hub (`scripts/descriptions-en.mjs`), loin de l'entrée qu'elle traduit : une
// app ajoutée ici n'y laissait qu'un avertissement de construction.

export const GITHUB_OWNER = 'mister-guiiug';

/**
 * L'ORIGINE qui héberge toute la famille — et la seule chose dont une CSP
 * puisse parler.
 *
 * Une URL de Pages (`pagesUrl`) porte un chemin, qui distingue les apps ;
 * `img-src` ne connaît que l'origine, qui les réunit. Les vingt sites du parc
 * la partagent : c'est pourquoi, en production, `img-src 'self'` laisse déjà
 * passer les icônes que `FamilyApps` va chercher chez les sœurs. En local,
 * non — d'où `vite-csp.js`, seul consommateur de cette constante.
 *
 * `github.io` est un SUFFIXE PUBLIC : `mister-guiiug.github.io` ne désigne pas
 * un sous-domaine de quelqu'un d'autre, mais une origine distincte et entière,
 * celle du compte. La nommer n'ouvre donc rien au-delà du parc.
 */
export const FAMILY_ORIGIN = `https://${GITHUB_OWNER}.github.io`;

/**
 * L'ÉDITEUR DE TOUTE LA FAMILLE : UN nœud schema.org, UN `@id`, repris par
 * RÉFÉRENCE partout ailleurs.
 *
 * Relevé du 29/09/2026 (audit SEO/GEO/AEO) : l'éditeur changeait d'une page à
 * l'autre — `Person` « mister-guiiug » sur les accueils des apps et sur leurs
 * pages de contenu, `Organization` « mister-guiiug » sur le hub, `Organization`
 * « Mister Puzzle » sur mister-puzzle, « GuiiuG » en titre du hub — et aucune
 * page ne partageait d'`@id`. Pour un graphe de connaissances, cela pouvait
 * faire trois éditeurs distincts. Le hub déclare ce nœud sous l'`@id` `#org` ;
 * les apps et les pages de contenu le reprennent tel quel dans leur `@graph`
 * et y renvoient par `author` et `publisher`.
 *
 * Gelé : c'est une donnée publiée, qu'un consommateur étale dans son propre
 * JSON-LD — pas un objet à modifier en place.
 */
export const PUBLISHER = Object.freeze({
  '@type': 'Organization',
  '@id': `${FAMILY_ORIGIN}/#org`,
  name: GITHUB_OWNER,
  alternateName: 'GuiiuG',
  url: `${FAMILY_ORIGIN}/`,
  logo: `${FAMILY_ORIGIN}/icon-512.png`,
  sameAs: Object.freeze([`https://github.com/${GITHUB_OWNER}`]),
});

/**
 * L'`@id` du site du parc (`WebSite`), déclaré par l'accueil du hub : chaque
 * app et chaque page de contenu s'y rattachent par `isPartOf`.
 */
export const SITE_ID = `${FAMILY_ORIGIN}/#site`;

/**
 * La clé IndexNow de l'origine — PUBLIQUE par construction.
 *
 * Le hub la sert à `${FAMILY_ORIGIN}/<clé>.txt` : c'est ainsi qu'on prouve à
 * IndexNow (Bing, Yandex, Seznam, Naver…) qu'on tient l'hôte. Une clé servie à
 * la RACINE couvre toutes les URL de l'origine, donc les vingt sites du parc ;
 * elle ne donne d'autre pouvoir que signaler des URL de cet hôte. Le
 * déploiement de chaque app (`pwa-deploy.yml`) s'en sert pour signaler ce
 * qu'il vient de publier — le workflow en porte une copie, qu'un test compare
 * à celle-ci.
 */
export const INDEXNOW_KEY = '130a4eff7f375c02c7340dcc38504187';

/**
 * Pseudo Buy Me a Coffee de la famille — le même que `.github/FUNDING.yml`.
 *
 * Séparé de l'URL parce que ce sont deux choses : le PSEUDO est ce qu'une app
 * surcharge (`sponsorUrl('autre.pseudo')`, `<SponsorProvider handle="…">`),
 * l'URL est ce qu'on affiche. Écrits ensemble, ils divergeaient : le 04/09/2026
 * `AppFooter` avait sa propre copie de l'URL en dur, et ne suivait donc pas le
 * catalogue.
 */
export const SPONSOR_HANDLE = 'mister.guiiug';

/** URL de soutien Buy Me a Coffee, depuis un pseudo. */
export function sponsorUrl(handle = SPONSOR_HANDLE) {
  return `https://buymeacoffee.com/${handle}`;
}

/** Lien sponsor commun à toute la famille (Buy Me a Coffee). */
export const SPONSOR_URL = sponsorUrl();

/** Maturités éditoriales, de la plus jeune à la plus mûre. */
export const MATURITIES = ['alpha', 'beta', 'stable'];

/** Rang d'une maturité — sert au tri, pas à l'affichage. */
export const MATURITY_ORDER = { alpha: 0, beta: 1, stable: 2 };

/** Domaines d'usage (éditorial, une seule valeur par app). */
export const CATEGORIES = [
  'sante',
  'sport',
  'jeux',
  'loisirs',
  'education',
  'outils',
  'dev',
];

/**
 * Familles de persistance, relevées dans le code des apps :
 *   supabase  Postgres + RLS, Auth, Realtime, RPC, Storage, Edge Functions
 *   firebase  Realtime Database / Firestore, Auth, Storage, Cloud Functions
 *   local     `localStorage` / IndexedDB seuls — aucun compte, aucun serveur
 *   api       backend maison ou API tierce, sans base cliente
 */
export const BACKENDS = ['supabase', 'firebase', 'local', 'api'];

/** Plateformes de livraison. */
export const PLATFORMS = ['web', 'desktop', 'extension'];

/**
 * Sous-chemins du paquet effectivement importés par chaque dépôt.
 *
 * RELEVÉ, pas éditorial : obtenu en cherchant `'@mister-guiiug/dev-pwa-config/…'`
 * entre guillemets dans le code source de chaque application — donc les imports
 * et les `extends` réels, pas les mentions en commentaire ni les copies
 * inlinées. Le tableau « Projets consommateurs » du README est engendré depuis
 * cette table : c'est la fin d'une liste tenue à la main en double, qui avait
 * déjà divergé sur la persistance de `miss-uwh`.
 *
 * Relevé du 31/08/2026 sur `main`, les dix-sept dépôts repris d'un coup. La
 * campagne du 26/08 n'avait porté que sur `mister-family-map` : les seize
 * autres entrées avaient TOUTES dérivé, et toujours par défaut — le relevé
 * oubliait des imports, il n'en inventait pas. Un seul retrait sur l'ensemble
 * (`react/use-update-prompt`, que `miss-supaboss` n'importe plus).
 *
 * Ce que la table dit d'utile au premier regard : `components.css` est repris
 * par quinze dépôts sur dix-sept — quatrième sous-chemin le plus adopté, juste
 * derrière `eslint-react`, `prettier` et `vitest-base` (seize chacun) —, alors
 * que `commitlint` plafonne à trois. Seize sous-chemins n'ont qu'un adoptant,
 * dont dix pour le seul `mister-family-map`.
 *
 * COMPLÉTÉ LE 05/09/2026 par `miss-supatool` et `mister-miss-koh`. Elles
 * consommaient le paquet depuis leur naissance sans figurer ici : elles
 * n'apparaissaient donc chez aucune de leurs sœurs, et surtout **quatre
 * exports que le relevé donnait pour morts avaient un adoptant** —
 * `PageContainer`, `SegmentedControl`, `Stat` et `resolveBackendKind`. Un
 * dépôt absent du catalogue est un dépôt que rien ne mesure : le chiffre
 * d'adoption ne dit pas ce que le paquet sert, il dit ce qu'on a pensé à
 * inscrire. C'est le geste que le générateur laisse délibérément à la main, et
 * que deux applications avaient sauté.
 *
 * ATTENTION à ce que cette table compte. Elle relève des SOUS-CHEMINS, pas des
 * symboles : une app qui importe `FamilyApps` depuis le baril `react` n'y fait
 * pas apparaître `react/family-apps`. Compter les adoptants d'un composant ici
 * donne un chiffre faux — `react/family-apps` y a un adoptant, quinze apps
 * l'affichent. Pour cette question, `showroom/adoption.js`, qui relève les
 * symboles.
 */
const CONSUMED = {
  'miss-carbook': [
    'components.css',
    'eslint-react',
    'image',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/confirm-dialog',
    'react/empty-state',
    'react/i18n',
    'react/observability',
    'react/sheet',
    'react/toast',
    'react/update-prompt-banner',
    'react/use-online',
    'react/use-update-prompt',
    'realtime',
    'realtime/supabase',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
    'web-vitals',
  ],
  'miss-contraction': [
    'download',
    'eslint-react',
    'lint-staged',
    'pdf',
    'playwright-base',
    'prettier',
    'react',
    'react/observability',
    'react/use-wake-lock',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
    'web-vitals',
  ],
  'miss-genius': [
    'apps-catalog',
    'components.css',
    'download',
    'eslint-react',
    'format',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/app-footer',
    'react/bottom-nav',
    'react/button',
    'react/confirm-dialog',
    'react/empty-state',
    'react/field',
    'react/i18n',
    'react/observability',
    'react/sheet',
    'react/update-prompt-banner',
    'react/use-update-prompt',
    'sw-update',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'versioned-store',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'miss-uwh': [
    'apps-catalog',
    'components.css',
    'download',
    'eslint-react',
    'format',
    'ical',
    'lint-staged',
    'playwright-a11y',
    'prettier',
    'react',
    'react/app-footer',
    'react/button',
    'react/confirm-dialog',
    'react/empty-state',
    'react/field',
    'react/i18n',
    'react/labels',
    'react/observability',
    'react/sheet',
    'react/toast',
    'react/update-prompt-banner',
    'storage',
    'supabase-client',
    'sw-update',
    'sync-queue',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'versioned-store',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
    'xlsx',
  ],
  'mister-cim10': [
    'components.css',
    'csv',
    'download',
    'eslint-react',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/bottom-nav',
    'react/confirm-dialog',
    'react/i18n',
    'react/labels',
    'react/observability',
    'react/theme-toggle',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'mister-footcoach': [
    'apps-catalog',
    'components.css',
    'download',
    'eslint-react',
    'ical',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/badge',
    'react/bottom-nav',
    'react/button',
    'react/confirm-dialog',
    'react/empty-state',
    'react/i18n',
    'react/icons-context',
    'react/icons-lucide',
    'react/observability',
    'react/sheet',
    'react/toast',
    'react/update-prompt-banner',
    'react/use-update-prompt',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'mister-puzzle': [
    'components.css',
    'eslint-react',
    'image',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/confirm-dialog',
    'react/observability',
    'react/update-prompt-banner',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
    'web-vitals',
  ],
  'miss-ticket-pwa': [
    'apps-catalog',
    'components.css',
    'eslint-react',
    'lint-staged',
    'pairing',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/i18n',
    'react/icons-lucide',
    'react/observability',
    'react/use-online',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'mister-doc': [
    'components.css',
    'eslint-react',
    'lint-staged',
    'pdf',
    'prettier',
    'push',
    'react',
    'react/bottom-nav',
    'react/button',
    'react/confirm-dialog',
    'react/empty-state',
    'react/field',
    'react/i18n',
    'react/icons-context',
    'react/icons-lucide',
    'react/labels',
    'react/observability',
    'react/sheet',
    'react/skeleton',
    'react/theme-provider',
    'react/toast',
    'react/update-prompt-banner',
    'react/use-update-prompt',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
    'xlsx',
  ],
  'miss-lookhouse': [
    'apps-catalog',
    'components.css',
    'eslint-react',
    'format',
    'geo',
    'prettier',
    'react/app-footer',
    'react/badge',
    'react/bottom-nav',
    'react/icons-context',
    'react/sparkline',
    'react/theme-provider',
    'react/theme-toggle',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vitest-base',
    'vitest-setup',
  ],
  'miss-badminton': [
    'apps-catalog',
    'components.css',
    'download',
    'eslint-react',
    'idb',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/confirm-dialog',
    'react/observability',
    'react/sheet',
    'react/sparkline',
    'react/use-online',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'miss-dice': [
    'apps-catalog',
    'commitlint',
    'download',
    'eslint-react',
    'lint-staged',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'react',
    'react/observability',
    'react/use-wake-lock',
    'share',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'miss-supaboss': [
    'apps-catalog',
    'commitlint',
    'components.css',
    'eslint-react',
    'format',
    'lint-staged',
    'playwright-base',
    'prettier',
    'react',
    'react/badge',
    'react/bottom-nav',
    'react/confirm-dialog',
    'react/empty-state',
    'react/error-boundary',
    'react/i18n',
    'react/icons-context',
    'react/observability',
    'react/skeleton',
    'react/toast',
    'react/update-prompt-banner',
    'react/use-online',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vitest-base',
    'vitest-setup',
  ],
  // Relevée le 05/09/2026, à l'inscription au catalogue. Seule app à importer
  // `SegmentedControl` et `Stat`, qui n'avaient AUCUN adoptant : deux
  // composants que `showroom/adoption.js` comptait pour morts.
  //
  // Elle importe en chemins PROFONDS (`react/button`, `react/card`…) là où la
  // plupart des apps passent par le baril `react`. Les deux sont légitimes ; il
  // faut juste savoir qu'un compte fait sur cette table ne mesure pas
  // l'adoption d'un composant — `FamilyApps` y semble à un adoptant alors que
  // quinze apps l'affichent, par le baril. Le relevé par symbole est dans
  // `showroom/adoption.js`, et c'est lui qui répond à cette question-là.
  'miss-supatool': [
    'components.css',
    'download',
    'eslint-react',
    'format',
    'prettier',
    'react/app-header',
    'react/badge',
    'react/bottom-nav',
    'react/button',
    'react/card',
    'react/confirm-dialog',
    'react/empty-state',
    'react/family-apps',
    'react/field',
    'react/observability',
    'react/page-container',
    'react/segmented-control',
    'react/stat',
    'react/theme-provider',
    'react/theme-toggle',
    'react/toast',
    'react/update-prompt-banner',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'mister-molkky': [
    'apps-catalog',
    'components.css',
    'download',
    'eslint-react',
    'lint-staged',
    'pairing',
    'playwright-a11y',
    'playwright-base',
    'prettier',
    'qr',
    'react',
    'react/confirm-dialog',
    'react/icons-context',
    'react/icons-lucide',
    'react/labels',
    'react/observability',
    'react/sheet',
    'react/skeleton',
    'react/sparkline',
    'react/use-online',
    'react/use-qr-scanner',
    'react/use-wake-lock',
    'share',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  'mister-qowa': [
    'apps-catalog',
    'components.css',
    'csv',
    'download',
    'eslint-react',
    'pairing',
    'playwright-base',
    'qr',
    'react/app-footer',
    'react/app-updates',
    'react/confirm-dialog',
    'react/error-boundary',
    'react/use-install-prompt',
    'share',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vitest-base',
  ],
  // Application Electron : elle ne prend du paquet que de l'habillage et du
  // formatage — `components.css` sans Tailwind, `format`, trois composants
  // React et `prettier`. Rien de la chaîne de build, de typage ni de test :
  // celle-ci lui est propre. L'entrée est restée vide jusqu'au 31/08/2026.
  'mister-quota': [
    'components.css',
    'format',
    'prettier',
    'react/confirm-dialog',
    'react/error-boundary',
    'react/toast',
  ],
  // Dix sous-chemins n'ont qu'elle pour adoptant : `correlation`, `logger`,
  // `map`, `map/maplibre`, `prefetch`, `react/app-version`,
  // `react/share-button`, `react/version`, `realtime/local` et `vite-version`.
  'mister-family-map': [
    'commitlint',
    'components.css',
    'correlation',
    'eslint-react',
    'geo',
    'lint-staged',
    'logger',
    'map',
    'map/maplibre',
    'playwright-a11y',
    'playwright-base',
    'prefetch',
    'prettier',
    'react',
    'react/app-version',
    'react/observability',
    'react/share-button',
    'react/update-prompt-banner',
    'react/version',
    'realtime',
    'realtime/local',
    'storage',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'vite-csp',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
  // Relevée le 05/09/2026, à l'inscription au catalogue. Seule app à importer
  // `resolveBackendKind` — le sélecteur de backend n'avait aucun adoptant —,
  // et seule avec `mister-doc` à prendre `react/use-media-query`. Avec
  // `miss-supatool`, elle sort aussi `PageContainer` de zéro.
  'mister-miss-koh': [
    'backend',
    'commitlint',
    'components.css',
    'eslint-react',
    'format',
    'lint-staged',
    'prettier',
    'react/app-footer',
    'react/app-header',
    'react/app-updates',
    'react/badge',
    'react/bottom-nav',
    'react/button',
    'react/card',
    'react/empty-state',
    'react/error-boundary',
    'react/icons-context',
    'react/icons-lucide',
    'react/labels',
    'react/page-container',
    'react/rive',
    'react/theme-provider',
    'react/use-media-query',
    'react/use-online',
    'storage',
    'supabase-client',
    'tailwind-preset.css',
    'tsconfig-app-react',
    'tsconfig-node',
    'versioned-store',
    'vite-csp',
    'vite-pwa-base',
    'vitest-base',
    'vitest-setup',
  ],
  // Inscrite le 07/09/2026, à sa naissance par `create-lg-pwa-app` : quatorze
  // lots en une journée. Première adoptante de `sync-queue`, `csv`, `xlsx`,
  // `image` et `react/use-action-guard` ensemble — l'hors-ligne de l'ADR
  // 0015 du squelette, joué de bout en bout.
  'mister-settle': [
    'apps-catalog',
    'auth/supabase',
    'backend',
    'commitlint',
    'components.css',
    'csv',
    'download',
    'eslint-react',
    'id',
    'idb',
    'image',
    'logger',
    'playwright-base',
    'prettier',
    'react/app-footer',
    'react/app-header',
    'react/app-updates',
    'react/app-version',
    'react/auth-provider',
    'react/badge',
    'react/bottom-nav',
    'react/button',
    'react/card',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/empty-state',
    'react/error-banner',
    'react/error-boundary',
    'react/family-apps',
    'react/field',
    'react/i18n',
    'react/login-form',
    'react/observability',
    'react/page-container',
    'react/pwa-install-prompt',
    'react/segmented-control',
    'react/share-button',
    'react/sheet',
    'react/skeleton',
    'react/stat',
    'react/sync-status-badge',
    'react/theme-provider',
    'react/theme-toggle',
    'react/toast',
    'react/use-action-guard',
    'react/use-online',
    'react/version',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-setup',
    'xlsx',
  ],
  // Relevée le 01/10/2026, à l'inscription : les imports réels du code
  // (`from`, `import()`, `@import`, `extends`, imports nus), pas les mentions
  // en commentaire. Seule app à importer la géométrie `sparkline` sans le
  // composant : elle dessine une courbe en grand, que `react/sparkline` ne
  // fait pas (les trois autres adoptants passent par lui).
  // Inscrite le 31/10/2026 à la naissance de miss-holi-voyage (create-lg-pwa-app).
  'miss-holi-voyage': [
    'analytics',
    'apps-catalog',
    'auth/supabase',
    'backend',
    'commitlint',
    'components.css',
    'download',
    'eslint-react',
    'id',
    'lint-staged',
    'logger',
    'playwright-a11y',
    'playwright-base',
    'playwright-entree',
    'prettier',
    'react/app-footer',
    'react/app-shell',
    'react/app-updates',
    'react/auth-provider',
    'react/badge',
    'react/button',
    'react/card',
    'react/chrome-prefs',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/consent-banner',
    'react/consent-section',
    'react/empty-state',
    'react/error-banner',
    'react/error-boundary',
    'react/family-about',
    'react/field',
    'react/i18n',
    'react/login-form',
    'react/observability',
    'react/segmented-control',
    'react/skeleton',
    'react/sync-status-badge',
    'react/theme-provider',
    'react/toast',
    'react/use-page-views',
    'react/version',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'testing/posthog',
    'testing/pwa-register',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
  // Inscrite le 17/11/2026, née le même jour de create-lg-pwa-app.
  'mister-uwh-tactic': [
    'analytics',
    'apps-catalog',
    'auth/supabase',
    'backend',
    'commitlint',
    'components.css',
    'download',
    'eslint-react',
    'id',
    'idb',
    'lint-staged',
    'logger',
    'playwright-a11y',
    'playwright-base',
    'playwright-entree',
    'prettier',
    'react/app-footer',
    'react/app-shell',
    'react/app-updates',
    'react/auth-provider',
    'react/badge',
    'react/button',
    'react/card',
    'react/chrome-prefs',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/consent-banner',
    'react/consent-section',
    'react/empty-state',
    'react/error-banner',
    'react/error-boundary',
    'react/family-about',
    'react/field',
    'react/i18n',
    'react/login-form',
    'react/observability',
    'react/privacy-notice',
    'react/segmented-control',
    'react/share-button',
    'react/sheet',
    'react/skeleton',
    'react/sync-status-badge',
    'react/theme-provider',
    'react/toast',
    'react/use-media-query',
    'react/use-page-views',
    'react/use-prefetch',
    'react/version',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'testing/posthog',
    'testing/pwa-register',
    'tsconfig-app-react',
    'tsconfig-node',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
  'miss-devises': [
    'analytics',
    'apps-catalog',
    'commitlint',
    'components.css',
    'download',
    'eslint-react',
    'format',
    'id',
    'idb',
    'lint-staged',
    'logger',
    'playwright-a11y',
    'playwright-base',
    'playwright-entree',
    'prettier',
    'react/app-footer',
    'react/app-shell',
    'react/app-updates',
    'react/button',
    'react/card',
    'react/chrome-prefs',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/consent-banner',
    'react/consent-section',
    'react/empty-state',
    'react/error-boundary',
    'react/family-about',
    'react/field',
    'react/i18n',
    'react/observability',
    'react/segmented-control',
    'react/sheet',
    'react/stat',
    'react/theme-provider',
    'react/toast',
    'react/use-page-views',
    'react/version',
    'sparkline',
    'tailwind-preset.css',
    'testing/posthog',
    'tsconfig-app-react',
    'tsconfig-node',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
  // Inscrite le 15/11/2026 à la naissance de mister-contrib (create-lg-pwa-app).
  'mister-contrib': [
    'analytics',
    'apps-catalog',
    'auth/supabase',
    'backend',
    'commitlint',
    'components.css',
    'download',
    'eslint-react',
    'id',
    'lint-staged',
    'logger',
    'playwright-a11y',
    'playwright-base',
    'playwright-entree',
    'prettier',
    'react/app-footer',
    'react/app-shell',
    'react/app-updates',
    'react/auth-provider',
    'react/button',
    'react/card',
    'react/chrome-prefs',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/consent-banner',
    'react/consent-section',
    'react/error-banner',
    'react/error-boundary',
    'react/family-about',
    'react/field',
    'react/i18n',
    'react/login-form',
    'react/observability',
    'react/segmented-control',
    'react/skeleton',
    'react/theme-provider',
    'react/toast',
    'react/use-page-views',
    'react/version',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'testing/posthog',
    'testing/pwa-register',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
  // Inscrite le 31/10/2026 à la naissance de miss-arcade (create-lg-pwa-app).
  'miss-arcade': [
    'analytics',
    'apps-catalog',
    'auth/supabase',
    'backend',
    'commitlint',
    'components.css',
    'download',
    'eslint-react',
    'id',
    'lint-staged',
    'logger',
    'playwright-a11y',
    'playwright-base',
    'playwright-entree',
    'prettier',
    'react/app-footer',
    'react/app-shell',
    'react/app-updates',
    'react/auth-provider',
    'react/button',
    'react/card',
    'react/chrome-prefs',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/consent-banner',
    'react/consent-section',
    'react/error-banner',
    'react/error-boundary',
    'react/family-about',
    'react/field',
    'react/i18n',
    'react/login-form',
    'react/observability',
    'react/segmented-control',
    'react/skeleton',
    'react/theme-provider',
    'react/toast',
    'react/use-page-views',
    'react/version',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'testing/posthog',
    'testing/pwa-register',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
  // Inscrite le 22/11/2026 à la naissance de miss-bonus-quest (create-lg-pwa-app).
  'miss-bonus-quest': [
    'analytics',
    'apps-catalog',
    'auth/supabase',
    'backend',
    'commitlint',
    'components.css',
    'download',
    'eslint-react',
    'id',
    'idb',
    'lint-staged',
    'logger',
    'playwright-a11y',
    'playwright-base',
    'playwright-entree',
    'prettier',
    'react/app-footer',
    'react/app-shell',
    'react/app-updates',
    'react/auth-provider',
    'react/badge',
    'react/button',
    'react/card',
    'react/chrome-prefs',
    'react/confirm-dialog',
    'react/connection-banner',
    'react/consent-banner',
    'react/consent-section',
    'react/empty-state',
    'react/error-banner',
    'react/error-boundary',
    'react/family-about',
    'react/field',
    'react/i18n',
    'react/i18n-lite',
    'react/labels-en',
    'react/login-form',
    'react/observability',
    'react/privacy-notice',
    'react/segmented-control',
    'react/theme-provider',
    'react/toast',
    'react/use-page-views',
    'react/version',
    'storage',
    'supabase-client',
    'sync-queue',
    'tailwind-preset.css',
    'testing/posthog',
    'testing/pwa-register',
    'versioned-store',
    'vite-csp',
    'vite-pwa',
    'vite-pwa-base',
    'vite-version',
    'vitest-base',
    'vitest-setup',
  ],
};

/** Tous les sous-chemins consommés au moins une fois, triés. */
export const CONFIG_SUBPATHS = [
  ...new Set(Object.values(CONSUMED).flat()),
].sort();

/** URL du dépôt GitHub d'une app à partir de son id (= nom du repo). */
export function repoUrl(id) {
  return `https://github.com/${GITHUB_OWNER}/${id}`;
}

/** URL GitHub Pages d'une app à partir de son id (base path inclus). */
export function pagesUrl(id) {
  return `${FAMILY_ORIGIN}/${id}/`;
}

/**
 * Fiche Modules Firefox d'une extension, à partir de son id AMO
 * (`mister-no-noise@mister-guiiug`, …). Via `URL` plutôt qu'une chaîne
 * littérale : CodeQL `js/incomplete-hostname-regexp` prenait sinon
 * `addons.mozilla.org/…` pour un motif d'hôte à points non échappés.
 */
export function amoUrl(addonId) {
  return new URL(`/firefox/addon/${addonId}/`, 'https://addons.mozilla.org')
    .href;
}

// Fabrique une entrée de catalogue. `appUrl` par défaut = GitHub Pages.
// `iconUrl` par défaut = `${appUrl}favicon.svg` (présent à la racine pour la
// plupart des apps de la famille, SVG net à toute taille). Surcharges :
//   - `icon: 'chemin/relatif.png'` → joint à `appUrl` (apps au nommage d'icône
//     différent : `icons/icon-192.png`, `logo.svg`, `icon.svg`, `logo.png`…) ;
//   - `iconUrl: '<URL absolue>'` ou `iconUrl: null` (app sans icône web) ;
//   - `appUrl`, `repoUrl`, `themeColor` (hébergement/casse custom) ;
//   - `category`, `backend`, `platform` (défaut `'web'`) ;
//   - `languages`, `features` : voir `FAMILY_APPS`.
/**
 * Le port de développement de chaque application — UNIQUE, pour que deux apps
 * tournent côte à côte sur le même poste.
 *
 * Relevé du 05/09/2026 : presque toutes démarraient sur le 5173 de Vite, et
 * cinq avaient choisi un port à la main sans registre (5204, 5214, 5234, 5236,
 * 5240). Les ports déjà choisis sont conservés ; les autres reçoivent une
 * valeur dans la plage 5201–5299. `miss-ticket-pwa` garde 1420, celui de sa
 * configuration Vite.
 *
 * Réservé hors catalogue : **5240** pour le squelette `pwa-starter-kit`. Le
 * générateur prend le plus petit port libre de la plage pour une app neuve,
 * et l'inscription au catalogue le fige.
 */
const DEV_PORTS = {
  'miss-carbook': 5201,
  'miss-contraction': 5202,
  'miss-genius': 5203,
  'miss-supaboss': 5204,
  'miss-uwh': 5205,
  'mister-cim10': 5206,
  'mister-footcoach': 5207,
  'mister-puzzle': 5208,
  'mister-doc': 5210,
  'miss-badminton': 5211,
  'miss-dice': 5212,
  'miss-devises': 5213,
  'miss-arcade': 5220,
  'mister-contrib': 5221,
  'mister-uwh-tactic': 5222,
  'mister-no-noise': 5223,
  'mister-no-prices': 5224,
  'miss-bonus-quest': 5225,
  'mister-gamemasters-notifs': 5226,
  'miss-holi-voyage': 5219,
  'miss-lookhouse': 5214,
  'mister-molkky': 5215,
  'mister-qowa': 5216,
  'mister-family-map': 5217,
  'mister-quota': 5218,
  'miss-supatool': 5234,
  'mister-miss-koh': 5236,
  'mister-settle': 5209,
  'miss-ticket-pwa': 1420,
};

/** Le port réservé au squelette, absent du catalogue par décision. */
export const STARTER_KIT_DEV_PORT = 5240;

/** La plage des ports de développement de la famille. */
export const DEV_PORT_RANGE = { min: 5201, max: 5299 };

/**
 * Le port de développement d'une app, ou le repli (5173, celui de Vite) pour
 * une app hors catalogue. À passer à `server.port` de `vite.config.ts`.
 */
export function devPortOf(id, fallback = 5173) {
  return DEV_PORTS[id] ?? fallback;
}

/**
 * Le plus petit port libre de la plage, hors catalogue et hors squelette —
 * ce que le générateur donne à une app neuve.
 *
 * @param {number[]} [pris] Ports occupés en plus du catalogue.
 */
export function freeDevPort(pris = []) {
  const occupes = new Set([
    ...Object.values(DEV_PORTS),
    STARTER_KIT_DEV_PORT,
    ...pris,
  ]);
  for (let port = DEV_PORT_RANGE.min; port <= DEV_PORT_RANGE.max; port += 1) {
    if (!occupes.has(port)) return port;
  }
  return null;
}

/**
 * L'ICÔNE D'UNE EXTENSION FIREFOX, SERVIE PAR LE HUB. Une extension n'a pas de
 * site Pages ; son icône était désignée sur raw.githubusercontent.com, que la
 * CSP des apps n'admet pas en `img-src` (seule l'origine de la famille y
 * entre, `vite-csp.js`). Relevé le 23/11/2026 : « Nos autres applications »
 * montrait les deux icônes cassées dans toutes les apps, et la vérification en
 * ligne de mister-puzzle échouait. Le hub (`mister-guiiug.github.io`) en sert
 * une copie sous `/icones/<id>.svg`.
 *
 * @param {string} id
 */
function iconeExtension(id) {
  return `${FAMILY_ORIGIN}/icones/${id}.svg`;
}

function app(id, name, description, maturity, overrides = {}) {
  const appUrl = overrides.appUrl ?? pagesUrl(id);
  let iconUrl;
  if ('iconUrl' in overrides) iconUrl = overrides.iconUrl;
  else if (overrides.icon) iconUrl = `${appUrl}${overrides.icon}`;
  else iconUrl = `${appUrl}favicon.svg`;
  return {
    id,
    name,
    description,
    descriptionEn: overrides.descriptionEn,
    maturity,
    category: overrides.category,
    backend: overrides.backend,
    platform: overrides.platform ?? 'web',
    configs: CONSUMED[id] ?? [],
    repoUrl: overrides.repoUrl ?? repoUrl(id),
    appUrl,
    iconUrl,
    themeColor: overrides.themeColor,
    devPort: overrides.devPort ?? DEV_PORTS[id],
  };
}

/**
 * Famille d'applications grand public. Exclut volontairement la librairie
 * `dev-pwa-config`, le squelette `pwa-starter-kit`, le générateur
 * `create-lg-pwa-app` et le monorepo `miss-ticket` (Tauri) : ce sont des
 * outils du parc, pas des applications qu'on installe. Trier par maturité puis
 * nom est fait à l'affichage, pas ici.
 *
 * Les langues et les fonctions relevées pour le référencement vivent dans
 * `apps-seo.js`, lu au BUILD seulement : ce module-ci part dans le bundle.
 *
 * @type {import('./apps-catalog').FamilyApp[]}
 */
export const FAMILY_APPS = [
  app(
    'miss-carbook',
    'Miss Carbook',
    'Comparatif collaboratif de véhicules, en temps réel.',
    'alpha',
    {
      descriptionEn: 'Collaborative vehicle comparison, in real time.',
      category: 'outils',
      backend: 'supabase',
    }
  ),
  app(
    'miss-contraction',
    'Miss Contraction',
    'Chronomètre de contractions et alertes maternité.',
    'stable',
    {
      descriptionEn: 'Contraction timer and maternity alerts.',
      icon: 'icon.svg',
      category: 'sante',
      backend: 'local',
    }
  ),
  app(
    'miss-genius',
    'Miss Genius',
    'Simulateur de moyennes scolaires (notes, scénarios, objectifs).',
    'stable',
    {
      descriptionEn:
        'School grade average simulator (marks, scenarios, goals).',
      icon: 'icons/icon-192.png',
      category: 'education',
      backend: 'local',
    }
  ),
  app(
    'miss-uwh',
    'Miss UWH',
    'Bilan comptable de saison pour club de hockey subaquatique.',
    'stable',
    {
      descriptionEn: 'Season accounting for an underwater hockey club.',
      icon: 'icons/icon-192.png',
      category: 'sport',
      backend: 'supabase',
    }
  ),
  app(
    'mister-cim10',
    'Mister CIM10',
    'Aide à la cotation CIM-10 dans le navigateur (export TXT/CSV/PDF).',
    'stable',
    {
      descriptionEn:
        'ICD-10 coding helper in the browser (TXT/CSV/PDF export).',
      category: 'sante',
      backend: 'local',
    }
  ),
  app(
    'mister-contrib',
    'Mister Contrib',
    'Calendrier de contributions consolidé depuis plusieurs forges, anonymisé.',
    'alpha',
    {
      descriptionEn:
        'Consolidated contribution calendar from multiple forges, anonymised.',
      category: 'dev',
      backend: 'local',
    }
  ),
  app(
    'mister-footcoach',
    'Mister Footcoach',
    "Gestion d'équipes de foot : compositions, statistiques, entraînements.",
    'alpha',
    {
      descriptionEn:
        'Football team management: line-ups, stats, training sessions.',
      icon: 'logo.svg',
      category: 'sport',
      backend: 'supabase',
    }
  ),
  app(
    'mister-puzzle',
    'Mister Puzzle',
    'Suivi collaboratif de progression de puzzle en temps réel.',
    'stable',
    {
      descriptionEn: 'Collaborative real-time jigsaw progress tracking.',
      category: 'jeux',
      backend: 'firebase',
    }
  ),
  app(
    'miss-ticket-pwa',
    'Miss Ticket',
    "Télécommande PWA pour l'application desktop Miss Ticket.",
    'alpha',
    {
      descriptionEn: 'PWA remote for the Miss Ticket desktop app.',
      category: 'outils',
      backend: 'firebase',
      // Ce que la PWA fait de son côté. Son README le dit : le desktop ne se
      // connecte plus à Firestore depuis le 21/05/2026, la chaîne complète ne
      // fonctionne donc pas aujourd'hui.
    }
  ),
  app(
    'mister-doc',
    'Mister Doc',
    'Planning de gardes de médecins synchronisé : vue mensuelle, compteurs week-end et heures.',
    'stable',
    {
      descriptionEn:
        'Synced medical on-call roster: monthly view, weekend and hour counters.',
      category: 'sante',
      backend: 'supabase',
    }
  ),
  app(
    'miss-lookhouse',
    'Miss LookHouse',
    'Veille immobilière : multi-sources, anti-doublons, historique des prix, scoring explicable.',
    'beta',
    {
      descriptionEn:
        'Property watch: multi-source, de-dupe, price history, explainable scoring.',
      category: 'outils',
      backend: 'supabase',
    }
  ),
  app(
    'miss-badminton',
    'Miss Badminton',
    'Suivi de scores et statistiques de badminton.',
    'stable',
    {
      descriptionEn: 'Badminton score tracking and statistics.',
      category: 'sport',
      backend: 'local',
    }
  ),
  app(
    'miss-dice',
    'Miss Dice',
    'Lanceur de dé à 6 faces, 100 % hors ligne, installable.',
    'stable',
    {
      descriptionEn: 'Six-sided dice roller, fully offline, installable.',
      category: 'jeux',
      backend: 'local',
    }
  ),
  app(
    'miss-supaboss',
    'Miss Supaboss',
    'Pilotage multi-comptes Supabase Free : pause/restore, quotas, démos.',
    'stable',
    // Pilote d'AUTRES comptes Supabase via un backend Node et un jeton
    // personnel : aucun client Supabase côté navigateur, d'où `api`.
    // Stable depuis 01/11/2026 : coffre obligatoire, proxy allowlist,
    // org/health/keep-alive, budgets CI = prod.
    {
      descriptionEn:
        'Multi-account Supabase Free control: pause/restore, quotas, demos.',
      category: 'dev',
      backend: 'api',
      // L'anglais couvre toute l'interface ; seuls les libellés de `shared/`
      // (statuts, quotas, dates relatives) restent en français.
    }
  ),
  app(
    'miss-supatool',
    'Miss Supatool',
    "Migration d'un projet Supabase vers un autre : structure, données et fichiers.",
    'beta',
    // Même raison que `miss-supaboss` : elle parle à des projets Supabase
    // TIERS en HTTP nu (PostgREST, API Storage) et à un relais pour l'API de
    // management. Aucun `@supabase/supabase-js` dans le paquet, d'où `api`.
    {
      descriptionEn:
        'Migrate a Supabase project to another: schema, data and files.',
      category: 'dev',
      backend: 'api',
    }
  ),
  app(
    'mister-molkky',
    'Mister Mölkky',
    'Compteur de scores pour parties de Mölkky (multi-appareils).',
    'stable',
    // `logo.png` PESAIT 1 276 707 OCTETS — 1,28 Mo pour une vignette de 40 px,
    // et le seul fichier du catalogue à dépasser 8 ko. Mesuré le 20/09/2026 :
    // il était réellement téléchargé en production par les seize apps sœurs
    // qui affichent la grille, à chaque ouverture de leur écran Paramètres. Le
    // catalogue pointe désormais l'icône que l'app déclare elle-même dans son
    // `index.html` (23 663 octets, 192 px), comme `miss-genius` et `miss-uwh`.
    // Rien ne mesurait ce poids : un budget de bundle ne voit pas ce qui part
    // chez le voisin.
    {
      descriptionEn: 'Score counter for Mölkky games (multi-device).',
      icon: 'icons/icon-192.png',
      category: 'jeux',
      backend: 'supabase',
    }
  ),
  app(
    'mister-qowa',
    'Mister Qowa',
    "Quiz interactif en temps réel : l'animateur pilote, les joueurs répondent.",
    'stable',
    // Pas de `favicon.svg` à la racine (404 vérifié en prod) : l'icône vit
    // dans `icons/`, et le SVG reste net à toute taille.
    {
      descriptionEn: 'Live interactive quiz: the host drives, players answer.',
      icon: 'icons/icon.svg',
      category: 'jeux',
      backend: 'firebase',
    }
  ),
  app(
    'mister-family-map',
    'Mister FamilyMap',
    'Idées de sorties en famille : carte collaborative, agenda et retours d’expérience.',
    'beta',
    // `loisirs` : la catégorie a été ajoutée pour elle. Sortir en famille n'est
    // ni un outil ni un jeu, et `outils` n'était qu'un pis-aller assumé à
    // l'ajout de l'app.
    {
      descriptionEn:
        'Family outing ideas: collaborative map, calendar and field notes.',
      category: 'loisirs',
      backend: 'supabase',
    }
  ),
  app(
    'mister-miss-koh',
    'Mister & Miss Koh',
    'Suivi de Koh-Lanta : candidats, épisodes, épreuves, conseils et votes. Indépendant, non officiel.',
    'stable',
    // `loisirs`, comme `mister-family-map` : accompagner une émission n'est ni
    // un jeu ni un outil. La description NOMME Koh-Lanta — c'est ce qu'on
    // cherche — et garde « non officiel » : l'app n'a aucun lien avec TF1 ni
    // la production, et sa donnée vient de Wikipédia, source collaborative.
    // Stable depuis 01/11/2026 : saison publiée, 38 migrations, pipeline
    // Wikipédia, suites pgTAP et site en prod à jour.
    {
      descriptionEn:
        'Adventure-season tracker: castaways, episodes, challenges, councils and votes. Unofficial.',
      category: 'loisirs',
      backend: 'supabase',
    }
  ),
  app(
    'mister-no-noise',
    'Sans bruit',
    'Extension Firefox qui retire le bruit récurrent de l’historique de navigation, entièrement en local.',
    'stable',
    // Extension Firefox (AMO) : pas de PWA. `appUrl` mène à la fiche Modules
    // Firefox ; l’icône est servie par le hub (voir `ICONE_EXTENSION`).
    // `local` : règles et réglages dans `storage.local`, aucune requête
    // réseau propre à l’extension.
    {
      descriptionEn:
        'Firefox extension that removes recurring noise from browsing history, entirely local.',
      appUrl: amoUrl('mister-no-noise@mister-guiiug'),
      iconUrl: iconeExtension('mister-no-noise'),
      category: 'outils',
      backend: 'local',
      platform: 'extension',
    }
  ),
  app(
    'mister-no-prices',
    'Sans prix',
    'Extension Firefox qui masque les prix des boutiques et petites annonces, pour parcourir des idées de cadeaux sans voir les coûts.',
    'stable',
    // Extension Firefox (AMO) : pas de PWA. `appUrl` mène à la fiche Modules
    // Firefox. `local` : réglages dans `storage.sync` / liste d’envies locale.
    {
      descriptionEn:
        'Firefox extension that hides prices on stores and classifieds, so gift ideas can be browsed without seeing costs.',
      appUrl: amoUrl('mister-no-price@mister-guiiug'),
      iconUrl: iconeExtension('mister-no-prices'),
      category: 'outils',
      backend: 'local',
      platform: 'extension',
    }
  ),
  app(
    'mister-gamemasters-notifs',
    'Notifs pour Gamemasters',
    'Extension Firefox, non officielle, qui affiche sur le bureau les notifications de thegamemasters.fr (retours en stock, baisses de prix, réponses), pour un ou plusieurs comptes.',
    'stable',
    // Extension Firefox (AMO) : pas de PWA. L’id AMO n’a PAS le préfixe
    // `mister-` du dépôt : l’extension est enregistrée sous
    // `gamemasters-notifs@mister-guiiug`, et un id gecko ne se renomme pas.
    // `loisirs` : suivre des bons plans n’est ni un outil métier ni un jeu.
    // `local` : aucun serveur propre ; elle ne parle qu’à thegamemasters.fr,
    // avec la session de l’utilisateur, et garde ses réglages dans
    // `storage.local`. La description dit « non officielle » : aucun lien
    // avec le site.
    {
      descriptionEn:
        'Unofficial Firefox extension that shows thegamemasters.fr notifications on the desktop (back in stock, price drops, replies), for one or several accounts.',
      appUrl: amoUrl('gamemasters-notifs@mister-guiiug'),
      iconUrl: iconeExtension('mister-gamemasters-notifs'),
      category: 'loisirs',
      backend: 'local',
      platform: 'extension',
    }
  ),
  app(
    'mister-quota',
    'Mister Quota',
    'Suivi de consommation des services IA (application desktop).',
    'alpha',
    // App Electron : pas de PWA hébergée → on pointe vers le dépôt (releases),
    // et pas d'icône web. `backend` volontairement absent : la section
    // « Stack » ne relève la persistance que des apps web.
    {
      descriptionEn: 'AI service usage tracker (desktop app).',
      appUrl: repoUrl('mister-quota'),
      iconUrl: null,
      category: 'dev',
      platform: 'desktop',
    }
  ),
  app(
    'mister-settle',
    'Mister Settle',
    'Partage de dépenses entre proches : qui a payé, qui doit combien, remboursements suggérés — sans paiement.',
    'beta',
    // `outils` : compter à plusieurs est un outil. Aucun paiement dans l'app,
    // et la description le dit : l'argent circule ailleurs, entre les gens.
    // Bêta depuis 01/11/2026 : espaces, répartitions et soldes en prod, CI et
    // suites Supabase vertes — encore en consolidation avant stable.
    {
      descriptionEn:
        'Split expenses with friends: who paid, who owes what, suggested reimbursements — no payments.',
      category: 'outils',
      backend: 'supabase',
    }
  ),
  app(
    'miss-devises',
    'Miss Devises',
    'Convertisseur de devises visuel : billets et pièces dessinés, conversion dans les deux sens, historique des taux et carnet annoté.',
    'stable',
    // `outils` : il n'y a pas de catégorie « voyage », et une app seule ne la
    // fonde pas. `local` : sans compte ni serveur, les taux viennent d'API
    // publiques lues par l'appareil (ADR 0013 de l'app).
    // Stable depuis 01/11/2026 : conversion visuelle, historique et carnet
    // hors ligne, site en prod à jour, CI et Lighthouse verts.
    {
      descriptionEn:
        'Visual currency converter: drawn banknotes and coins, two-way conversion, rate history and an annotated notebook.',
      category: 'outils',
      backend: 'local',
    }
  ),
  app(
    'miss-arcade',
    'Miss Arcade',
    'Jeux tactiles pour stand et point de vente : bandit manchot et roue, lots pondérés, messages personnalisés, formulaire leads, hors ligne.',
    'alpha',
    // `jeux` : bandit et roue de stand, pas un outil métier. Alpha : le métier
    // de l'accueil d'exemple reste à remplacer.
    {
      descriptionEn:
        'Touch games for booths and stores: slot machine and prize wheel, weighted prizes, custom messages, lead form, offline.',
      category: 'jeux',
      backend: 'local',
    }
  ),
  app(
    'miss-holi-voyage',
    'Miss Holi Voyage',
    'Agent de préparation de voyage en famille : profil du foyer, questions IA, vols, hub ou roadtrip, shortlist d’excursions.',
    'alpha',
    // `loisirs`, comme family-map et miss-koh : préparer / vivre un voyage
    // en famille n’est ni un outil métier ni un jeu. Alpha : le parcours IA
    // et les décisions partagées se consolident encore.
    {
      descriptionEn:
        'Family trip prep agent: household profile, AI questions, flights, hub or roadtrip, excursion shortlist.',
      category: 'loisirs',
      backend: 'supabase',
    }
  ),
  app(
    'mister-uwh-tactic',
    'Mister UWH Tactic',
    'Tableau tactique de hockey subaquatique : joueurs, arbitres et palet, phases animées, vue 3D.',
    'alpha',
    // `sport`, comme miss-uwh, la compta du même sport. Port 5222 et non le
    // 5221 que le générateur lui avait donné : il lisait le socle publié,
    // d'avant l'inscription de mister-contrib (#511), qui l'avait déjà pris.
    // `local` : les schémas vivent sur l'appareil, partagés par lien.
    {
      descriptionEn:
        'Underwater hockey tactics board: players, referees and puck, animated plays, 3D view.',
      category: 'sport',
      backend: 'local',
    }
  ),
  app(
    'miss-bonus-quest',
    'Miss Bonus Quest',
    'Les enfants déclarent des actes perso et collectifs ; les parents valident et convertissent points et streaks en minutes d’écran gagnées.',
    'alpha',
    // `loisirs` : gamification familiale, ni outil métier ni jeu de stand.
    // `supabase` : sync optionnelle par instantané (ADR 0014 de l’app) ;
    // sans projet configuré, le foyer reste local.
    {
      descriptionEn:
        'Kids log personal and household chores; parents approve them and turn points and streaks into earned screen time.',
      category: 'loisirs',
      backend: 'supabase',
      themeColor: '#0d7377',
    }
  ),
];

/** Les apps de la famille SAUF celle d'id `currentId` (ordre préservé). */
export function otherApps(currentId) {
  return FAMILY_APPS.filter(a => a.id !== currentId);
}

/** Une app par son id, ou `undefined`. */
export function appById(id) {
  return FAMILY_APPS.find(a => a.id === id);
}

/**
 * Normalise pour la recherche : minuscules, sans diacritiques. « Mölkky » et
 * « molkky » doivent trouver la même carte — le contraire serait une recherche
 * qui ne marche que pour qui connaît déjà l'orthographe exacte.
 */
function normalize(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Tri d'une liste d'apps. Ne mute pas l'entrée.
 *   `curated`   ordre du catalogue (défaut) — l'ordre éditorial
 *   `maturity`  stable → bêta → alpha, puis nom
 *   `name`      alphabétique, avec la collation française
 *
 * @param {import('./apps-catalog').FamilyApp[]} apps
 * @param {'curated'|'maturity'|'name'} [by]
 */
export function sortApps(apps, by = 'curated') {
  const list = [...apps];
  if (by === 'name') return list.sort((a, b) => a.name.localeCompare(b.name));
  if (by === 'maturity') {
    return list.sort(
      (a, b) =>
        MATURITY_ORDER[b.maturity] - MATURITY_ORDER[a.maturity] ||
        a.name.localeCompare(b.name)
    );
  }
  return list;
}

/**
 * Filtre le catalogue. Chaque critère est optionnel ; un critère absent
 * n'exclut rien. `query` cherche dans l'id, le nom et la description.
 *
 * @param {{
 *   query?: string,
 *   maturity?: string|string[],
 *   category?: string|string[],
 *   backend?: string|string[],
 *   platform?: string|string[],
 * }} [criteria]
 * @param {import('./apps-catalog').FamilyApp[]} [apps]
 */
export function filterApps(criteria = {}, apps = FAMILY_APPS) {
  const wanted = value =>
    value == null ? null : new Set(Array.isArray(value) ? value : [value]);
  const maturity = wanted(criteria.maturity);
  const category = wanted(criteria.category);
  const backend = wanted(criteria.backend);
  const platform = wanted(criteria.platform);
  const config = wanted(criteria.config);
  const terms = normalize(criteria.query ?? '')
    .split(/\s+/)
    .filter(Boolean);

  return apps.filter(a => {
    if (maturity && !maturity.has(a.maturity)) return false;
    if (category && !category.has(a.category)) return false;
    if (backend && !backend.has(a.backend)) return false;
    if (platform && !platform.has(a.platform)) return false;
    // Un dépôt correspond dès qu'il consomme L'UN des sous-chemins demandés.
    if (config && !a.configs.some(c => config.has(c))) return false;
    if (!terms.length) return true;
    // Les facettes entrent dans le texte cherché : une pastille « Supabase 6 »
    // à côté d'un champ où « supabase » ne trouve rien, c'est la page qui se
    // contredit sous les yeux de qui l'utilise.
    const haystack = normalize(
      [a.id, a.name, a.description, a.category, a.backend, a.platform]
        .filter(Boolean)
        .join(' ')
    );
    // Tous les mots doivent apparaître : « puzzle temps » doit affiner, pas
    // élargir.
    return terms.every(term => haystack.includes(term));
  });
}

/**
 * Compte les apps par valeur d'un champ. La clé `''` regroupe les apps dont le
 * champ est absent — c'est le cas de `backend` pour l'app desktop.
 *
 * @param {'maturity'|'category'|'backend'|'platform'} key
 * @param {import('./apps-catalog').FamilyApp[]} [apps]
 * @returns {Record<string, number>}
 */
export function countBy(key, apps = FAMILY_APPS) {
  const out = {};
  for (const a of apps) {
    const value = a[key] ?? '';
    out[value] = (out[value] ?? 0) + 1;
  }
  return out;
}

/**
 * Nombre de dépôts consommant chaque sous-chemin. Un dépôt compte une fois par
 * sous-chemin, jamais plus : c'est un taux d'adoption, pas un nombre d'imports.
 * Les sous-chemins que personne n'utilise sont absents du résultat.
 *
 * @param {import('./apps-catalog').FamilyApp[]} [apps]
 * @returns {Record<string, number>}
 */
export function countByConfig(apps = FAMILY_APPS) {
  const out = {};
  for (const a of apps) {
    for (const c of new Set(a.configs)) out[c] = (out[c] ?? 0) + 1;
  }
  return out;
}
