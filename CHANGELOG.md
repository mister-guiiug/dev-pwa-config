# Changelog

## 6.44.0

### Minor Changes

- 5b7e9e2: `pwa-supabase-backup.yml` : la sauvegarde se chiffre vers une clé **publique**
  age (`age-recipients`) et se connecte avec les secrets déjà posés pour les
  migrations (`SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `project-id`). Un
  dépôt qui migre par la CI n'a donc aucun secret à ajouter, et GitHub ne peut
  pas relire ce qu'il écrit. `SUPABASE_DB_URL` et `BACKUP_PASSPHRASE` restent
  acceptés.

## 6.43.0

### Minor Changes

- 86ed9f1: `apps-catalog` : **Notifs pour Gamemasters** (`mister-gamemasters-notifs`) rejoint `FAMILY_APPS`, troisième extension Firefox du catalogue. Extension non officielle qui affiche sur le bureau les notifications de thegamemasters.fr. Fiche Modules Firefox sous son id gecko `gamemasters-notifs@mister-guiiug` (sans le préfixe `mister-` du dépôt), icône servie par le hub, catégorie `loisirs`, backend `local`, maturité `stable`, port de développement 5226. Palette tirée de l'icône et des menus de Firefox (`themes`), langues et fonctions (`apps-seo`).
  
  Aucune rupture pour les apps consommatrices : l'extension paraît dans « Nos autres applications » à la montée suivante du socle, sans autre geste.

### Patch Changes

- Valeurs par défaut des workflows réutilisables : CLI Supabase 3.7.0 au lieu de 3.5.0 (action `supabase-migrate`, `pwa-supabase-migrate.yml`, `pwa-supabase-test.yml`), et Playwright 1.66.1 au lieu de 1.65.2 pour la vérification du site en ligne (`pwa-deploy.yml`, `verify-playwright-version`).
- 82f9840: `pwa-deploy.yml` : le build échoue avant la publication si `sitemap.xml`, `llms.txt`, `robots.txt` ou `seo-state.json` est vide, ou si `sitemap.xml` ne contient aucune URL. Relevé du 14/12 : mister-contrib servait un plan de site et un `llms.txt` à 0 octet derrière un déploiement vert.
- 575dd32: Node 26.15.1 par défaut, à la place de 26.15.0 : action `setup-pwa`, workflows réutilisables (`pwa-ci`, `pwa-deploy`, `pwa-lighthouse`, `pwa-worker-deploy`, `npm-publish`), `.nvmrc` du socle, et version conseillée par `pwa-doctor` et `doctor-fix`. Node 26.15.1 embarque le même npm que la 26.15.0 (11.21.3) : la contrainte `npm` du préréglage Renovate ne change pas, et les verrous restent écrits par le npm de la CI.
- 7196103: `pwa-deploy.yml` : la vérification du site en ligne rejoue un 5xx passager de l'hébergement au lieu de rougir au premier. Quand un 5xx de même origine est seul en cause, la page est rouverte dans un navigateur neuf, trois visites au plus (30 s puis 60 s d'attente). S'il disparaît, il reste un avertissement ; s'il persiste, le run échoue. Un 404, une violation CSP ou une app qui ne monte pas sans 5xx échouent toujours dès la première visite.

## 6.42.0

### Minor Changes

- 32ceca0: `versioned-store` : l'écriture refusée se dit. Toute la famille partage une origine (`mister-guiiug.github.io`), donc un seul `localStorage` d'environ 5 Mo, et le quota plein n'a rien de théorique : le 09/12/2026, mister-uwh-tactic affichait « Enregistré » puis perdait le schéma au rechargement. `storage.js` (`writeJson`, et donc `Store.set`) rendait déjà `false` quand `setItem` levait, et `save()` transmettait ce booléen ; mais `import()` l'ignorait et rendait des données qui n'étaient pas rangées, la migration persistée par `load()` aussi, et une app n'avait aucun moyen de l'apprendre sans tester chaque appel.
  
  - Nouvelle option `onWriteError({ key, cause? })`, appelée à chaque écriture refusée : `save`, migration persistée par `load`, écriture finale d'`import`, copie de côté. `key` est la clé sans le préfixe du magasin (`'data'`, `'data.backup-v1'`) ; `cause` n'est présente que si le magasin a levé. Une exception levée par le rappel est ignorée.
  - `import()` lève désormais une erreur lisible (« le stockage a refusé l'écriture… rien n'a été importé ») quand l'écriture finale échoue ; l'état d'avant reste intact.
  - `save()` rend toujours `true` ou `false`, et ne lève plus si un magasin injecté lève : il rend `false` et transmet l'exception en `cause`. `load()` ne lève toujours pas ; une migration non rangée rend la donnée et rejouera au chargement suivant. Et **sans copie, pas d'écrasement** : si une copie de côté est refusée (avant une migration, ou avant de rendre le seed sur une donnée illisible), l'original reste sous la clé, et aucune écriture ne le remplace — `save()` rend `false`, `import()` lève — tant que la copie n'a pas pu être rangée ; chaque écriture la retente d'abord, et `clear()` lève la garde. Avant ce changement, un magasin qui levait sur la copie interrompait `load()` ; un magasin qui rendait `false` laissait écraser l'original.
  
  Migration facultative : rien ne change pour l'app qui ignore le retour de `save()`. Celle qui veut prévenir l'utilisateur passe `onWriteError` (un toast, une bannière) ; l'écran d'import, qui attrapait déjà les erreurs d'`import()`, affiche maintenant aussi celle du stockage plein.

### Patch Changes

- 78edc36: Node 26.15.0 par défaut, à la place de 26.14.0 : action `setup-pwa`, workflows réutilisables (`pwa-ci`, `pwa-deploy`, `pwa-lighthouse`, `pwa-worker-deploy`, `npm-publish`), `.nvmrc` du socle, et version conseillée par `pwa-doctor` et `doctor-fix`. Node 26.15.0 embarque le même npm que la 26.14.0 (11.21.3) : la contrainte `npm` du préréglage Renovate ne change pas, et les verrous restent écrits par le npm de la CI.

## 6.41.1

### Patch Changes

- 3100231: Node 26.14.0 par défaut, à la place de 26.13.1 : action `setup-pwa`, réutilisables `pwa-ci`, `pwa-deploy`, `pwa-lighthouse`, `pwa-worker-deploy` et `npm-publish`, `.nvmrc` du socle, et la version que `pwa-doctor` conseille (et que `--fix` écrit) à une app sans `.nvmrc`. Le préréglage Renovate relève avec elle `constraints.npm` de 11.20.0 à 11.21.3, le npm qu'embarque Node 26.14.0 : sans cela, Renovate écrirait les verrous avec un npm plus ancien que celui qui les vérifie en CI (« Lockfile in sync »). Les apps reçoivent la nouvelle version de Node à la publication, quand l'étiquette `v6` avance.
- e8ca9f4: `pwa-deploy` : Playwright 1.65.2 par défaut pour la vérification du site en ligne (entrée `playwright`, à la place de 1.65.1).
- 5cbd7ce: CLI Supabase 3.5.0 par défaut (action `supabase-migrate`, réutilisables `pwa-supabase-migrate` et `pwa-supabase-test`, à la place de 3.4.0).

## 6.41.0

### Minor Changes

- 4e63dfa: `pwa-doctor` : nouvelle dette `herite-du-squelette`. Le générateur (`create-lg-pwa-app`) recopie les visuels du squelette (favicon, icônes, captures du manifeste, image de partage) et en note désormais l'empreinte SHA-256 dans `pwaDoctor.heritage`. Le docteur nomme à chaque build ceux qui sont encore identiques, les regroupe par dossier, et donne le geste dans l'ordre (`npm run icons`, `npm run screenshots`, `npx pwa-og-image`). Quand le dernier est refait, il le dit (info `heritage-solde`) et le refus posé à la naissance se signale périmé. Le 24/11/2026, miss-arcade, miss-bonus-quest et miss-holi-voyage servaient encore l'image de partage du squelette (« PWA Starter Kit » sur la carte du hub), et miss-bonus-quest et mister-contrib ses captures, sans que rien ne le dise. Sans `pwaDoctor.heritage`, le contrôle se tait : aucune app existante n'est touchée.

## 6.40.1

### Patch Changes

- 9df8653: Catalogue : les icônes des deux extensions Firefox (`mister-no-noise`, `mister-no-prices`) sont servies par le hub, sous `https://mister-guiiug.github.io/icones/<id>.svg`. Elles étaient désignées sur `raw.githubusercontent.com`, que la CSP des apps n'admet pas en `img-src` : « Nos autres applications » les montrait cassées dans toutes les apps, et la vérification en ligne de mister-puzzle échouait (23/11/2026). L'adresse de mister-no-noise était en plus périmée (404). Un test exige désormais que toute icône du catalogue soit sur l'origine de la famille.

## 6.40.0

### Minor Changes

- 81e2958: SEO : « Dans la même catégorie » lie aussi les guides de chaque app sœur (au plus deux), sur les pages de contenu françaises et dans le contenu servi des accueils. Les guides sont listés dans `APP_GUIDES` (`apps-seo.js`, lu au build seulement), avec `guidesDe(id)`.
  
  Le `<title>` de l'accueil est servi sur une seule ligne (`titreSurUneLigne`) : Prettier coupait les titres longs dans `index.html`, et cinq accueils servaient un titre avec un retour à la ligne.

## 6.39.0

### Minor Changes

- 5c8ab70: `apps-catalog` : **Sans prix** (`mister-no-prices`) et **Sans bruit** (`mister-no-noise`) rejoignent `FAMILY_APPS`. Nouvelle valeur de `platform` : `extension` (avec `web` et `desktop`). Liens vers leurs fiches Modules Firefox, icônes du dépôt, catégorie `outils`, backend `local`, maturité `stable`. Palettes relevées dans leurs CSS, données SEO, prose Stack à 11 apps local-first, miroirs du showroom.
  
  Aucune rupture pour les apps consommatrices : `platform === 'web'` reste le filtre des PWA ; les extensions apparaissent dans la grille « Nos autres applications » à la prochaine publication.
- a798f16: `vite-pwa` : `isOnDemandSocleModule(id)` et `ON_DEMAND_SOCLE_MODULES`, les modules du socle chargés à la demande, qu'un morceau nommé ne doit pas avaler. À la sortie de 6.38.0, `analytics-erreurs.js` (1,8 kB gzip), importé par `import()` seulement, est tombé dans le `vendor` préchargé des quinze apps dont le `manualChunks` y range tout `node_modules` : chaque visiteur le téléchargeait au premier affichage, option activée ou non, et trois montées ont dépassé leur budget le même soir (mister-cim10, miss-uwh, mister-footcoach, 21/11/2026). Les trois s'en sont sorties par la même ligne, écrite chacune de son côté ; la liste vit désormais dans le socle, et le prochain module chargé à la demande y entre sans que les apps aient à changer.
  
  `analytics` : le nettoyage des URL (`analytics-url.js`) est importé à l'accord, avec posthog-js, et plus statiquement : il ne sert que dans le `before_send` passé à `init`. Sans lui, rien n'est initialisé — l'URL d'entrée de session ne part jamais sans nettoyage. Gain mesuré sur mister-cim10 avec la ligne ci-dessous : 0,5 kB gzip de moins au `vendor` préchargé, en plus des 1,8 kB d'`analytics-erreurs.js`.
  
  `pwa-doctor` : nouvelle dette `module-a-la-demande-precharge`, un module de `ON_DEMAND_SOCLE_MODULES` qu'un regroupement a rangé dans un morceau du démarrage (fermeture des imports statiques depuis la page). Lue dans les cartes de source : sans elles, le contrôle se tait.
  
  Migration : une ligne, en tête du `manualChunks` des apps qui ont un fourre-tout (`return 'vendor'`), à la place de l'exclusion d'`analytics-erreurs` écrite à la main :
  
  ```ts
  import { isOnDemandSocleModule } from '@mister-guiiug/dev-pwa-config/vite-pwa';
  
  manualChunks(id) {
    if (isOnDemandSocleModule(id)) return;
    // …
  }
  ```
  
  Sans elle, rien ne casse : `pwa-doctor` signale la dette, et le budget du préchargé la paie. Les apps découpées par `codeSplitting.groups` sans fourre-tout ne sont pas concernées.

### Patch Changes

- 22747fa: `supabase-migrate` et `pwa-supabase-migrate` sous la CLI Supabase 3 : `db push` visait la base **locale**, la cible par défaut de la 3, et hors terminal la CLI refusait tout changement hébergé sans `--yes`. Le 21/11/2026, avec la 3.2.0 devenue le défaut en 6.38.0, miss-carbook a cherché `127.0.0.1:54322` (rien d'appliqué, déploiement sauté) et le déploiement des Edge Functions de mister-doc s'est arrêté sur « Confirmation required ». L'action lit le majeur de la CLI : en 3, `supabase db push --remote --password … --yes` ; en 2 (`cli-version: 2.x`), la commande d'avant. `supabase functions deploy` passe `--yes`, que la 2 accepte aussi. Rien à changer dans les apps.

## 6.38.0

### Minor Changes

- b8b973c: `astryx.css` : la grammaire d'Astryx, le design system open source de Meta, posée sur le contrat `--dwc-*`. Les noms d'Astryx (`--color-<élément>-<rôle>`, `--text-heading-1..4-*`, `--text-body|label|code|supporting-*`, `--font-size-*`, `--spacing-*` au pas de 4 px, `--radius-inner|element|container|full`, `--shadow-low|med|high`, `--duration-*`, `--ease-*`, `--size-element-sm|md|lg`, `--focus-outline-*`) : les couleurs en alias des `--dwc-*` (une seule source, l'app continue de peindre sa palette), les échelles aux valeurs d'Astryx. Au doigt (`pointer: coarse`), le texte courant passe à 16 px ; sous `prefers-reduced-motion`, les durées tombent à 0,01 ms. Trois écarts assumés, ceux des deux apps : 44 px pour `--size-element-lg` (Astryx s'arrête à 36), `--color-border-emphasized` sur `--dwc-border-strong` à 3:1, avec le repli `--dwc-border` de `components.css` (le #CCD3DB d'Astryx tient 1,5:1), et ni police ni accent imposés.
  
  Promu de mister-uwh-tactic (ADR 0017) et mister-cim10, qui avaient écrit chacune cette couche de leur côté sans installer le paquet d'Astryx (StyleX obligatoire). La feuille ne reprend que ce qu'elles ont en commun.
  
  Importer `astryx.css` ne change rien à l'écran : elle ne pose que des custom properties sur `:root`, et aucun de ses noms n'est lu par `components.css`, `tokens.css` ou le preset. `astryx-fluid.css`, à importer en plus et seulement si l'app le veut, ramène les `--text-fluid-*` que lisent les composants du socle sur les crans d'Astryx — et change donc le texte de tous les composants. Les apps qui n'importent ni l'une ni l'autre ne voient aucune différence.
  
  Migration : facultative. mister-uwh-tactic et mister-cim10 pourront retirer de leur feuille ce que le socle déclare désormais (le détail est dans la PR) ; mister-cim10 devra d'abord peindre ses `--dwc-*` au lieu de les brancher sur ses `--color-*`, sans quoi les deux alias se répondent en cycle. Une valeur que l'app garde se redéclare après l'import, ombres sombres comprises ; une durée ou une taille de texte se répète aussi dans son `@media`, sans quoi le mouvement réduit ou les 16 px au doigt disparaissent pour ce nom. Une app sans `tokens.css` peint les dix rôles que la feuille lit sans repli (liste dans `docs/INTERFACE.md`).
- 770a299: `analytics` : le suivi des erreurs PostHog, en option, par `errorTrackingLoader`. Le projet PostHog du parc a la capture des exceptions activée côté serveur et n'a reçu aucun `$exception` en soixante jours : les applications chargent `posthog-js/dist/module.slim.js`, qui n'embarque pas les classes du suivi des erreurs. Le nouveau chargeur les fournit (`() => import('posthog-js/dist/extension-bundles.js').then(m => m.ErrorTrackingExtensions)`) ; `ConsentBanner`, `ConsentSettings`, `ConsentSection`, `PrivacyNotice` et `useConsentChoice` le relaient comme `loader`. Il est appelé à l'accord, jamais avant ; le socle n'en garde que `exceptions` et `exceptionObserver`, les passe à `init` par `__extensionClasses` (option interne de posthog-js, vérifiée après `init` : la console le dit si elle n'est pas prise) et capte les erreurs non rattrapées et les promesses rejetées, jamais les `console.error`.
  
  Chaque `$exception` part nettoyé par `nettoieException`, posée en `before_send` avec les extensions — jamais de capture sans elle : dans les messages et dans toute propriété d'adresse (`$current_url`, `$referrer`, `$pathname`, les propriétés d'entrée de session `$session_entry_url` / `$session_entry_referrer` que posthog-js joint à chaque événement, les `$initial_*`, y compris dans `$set` et `$set_once`), adresses, suites de quatre chiffres ou plus, requêtes et fragments d'URL (le second fragment d'un retour Supabase `#/reset#access_token=…` compris), UUID, jetons et texte cité qui porte une espace sont remplacés par des marqueurs (`nettoieTexteLibre`, entrée coupée à deux mille caractères avant les motifs). Le type et les cadres de pile restent. Sans le chargeur, ou si ses extensions n'arrivent pas, `init` reçoit `capture_exceptions: false` : le réglage serveur ne peut pas allumer une capture sans nettoyage, même avec la build complète de posthog-js. Les autres événements ne passent que par le nettoyage des URL, commun à tous (voir les correctifs ci-dessous), qui précède celui-ci. Ce nettoyage vit dans un nouveau module, `analytics-erreurs.js`, qu'`analytics.js` n'importe que dynamiquement, à l'accord, quand le chargeur est fourni. `app_version` rejoint `app_name` en super-propriété quand `versionPlugin` a posé la version dans la page.
  
  Coût pour une app qui l'active : un morceau `extension-bundles` de 57,1 kB gzip avec posthog-js 1.438.2 (70,9 kB avec 1.445.4), non élagable, compté par `totalGzipKb` et rangé dans le précache. Pour toutes les apps, même sans l'option : 0,3 kB gzip de plus au morceau principal, et le morceau `analytics-erreurs` (1,8 kB gzip) émis à part, jamais exécuté sans le chargeur. `OPTIONS_VIE_PRIVEE` ne change pas ; `init` reçoit une option de plus, `capture_exceptions: false`, que seul l'observateur des exceptions lit.
  
  Migration : facultative. Une app qui veut ses erreurs passe le même `errorTrackingLoader` au bandeau et à la section, vérifie son budget, et complète sa mention de confidentialité (finalité « erreurs », sous le même accord que la mesure d'audience) — voir `docs/CONFIGS.md`.

### Patch Changes

- a82b044: `analytics` : les URL que PostHog joint de lui-même à chaque événement sont nettoyées avant de
  partir. posthog-js ajoute à tout ce qui part `$session_entry_url` et `$session_entry_referrer`,
  relevées au début de la session, fragment compris : après une redirection Supabase
  (`?code=…`, `#access_token=…&refresh_token=…`), les jetons partaient avec chaque vue et chaque
  geste de la session, même une fois la barre d'adresse nettoyée. Un `before_send` posé dans tous
  les cas (`analytics-url.js`) ne laisse partir, pour toute clé d'URL ou de référent
  (`$current_url`, `$referrer`, `$session_entry_*`, `$initial_*`, dans les propriétés, `$set` et
  `$set_once`), que l'origine, le chemin et la route d'un `HashRouter` ; requête et fragment
  deviennent `?[requête]` et `#[fragment]`. Rien à changer dans les apps.
- Workflows réutilisables : nouvelles valeurs par défaut, que les apps reçoivent par l'étiquette `v6`.
  
  - **CLI Supabase 3.2.0** par défaut (était 2.119.0) dans l'action `supabase-migrate`, `pwa-supabase-migrate` et `pwa-supabase-test` : une **majeure**, que la CI du socle ne joue contre aucune base réelle. Une app qui veut rester en 2.x passe son entrée `cli-version`.
  - **Playwright 1.65.1** par défaut dans `pwa-deploy` (était 1.64.1).
  - Actions tierces : `supabase/setup-cli` 3.2.0, `vice` 3.5.0, `renovatebot/github-action` 46.3.14, toujours épinglées par empreinte ; `actions/upload-artifact` v7 (rapports de `pwa-ci`, `pwa-deploy`, `pwa-supabase-backup`), `github/codeql-action` v4, `actions/dependency-review-action` v5.0.1.

## 6.37.1

### Patch Changes

- 29ca3d8: Node 26.13.1 (version de sécurité du 10/11/2026, npm 11.20.0 comme la 26.13.0) partout où le parc épinglait 26.13.0 : action `setup-pwa`, les cinq réutilisables (`pwa-ci`, `pwa-deploy`, `pwa-lighthouse`, `pwa-worker-deploy`, `npm-publish`), gabarit `templates/.nvmrc`, conseil `nvmrc` de `pwa-doctor` et `doctor-fix`.
  
  Migration : aucune pour une app qui n'écrit pas `node-version` : ses workflows passent en 26.13.1 dès que l'étiquette `v6` avance. Son `.nvmrc` monte par la PR de Renovate.

## 6.37.0

### Minor Changes

- dfe727a: `react/i18n-lite` : la même `createI18n`, au même contrat, sans les sept langues de libellés des composants. Le français est toujours là ; on ajoute une ligne par langue parlée (`labels: { en }`, avec `import en from '…/react/labels-en'`). `react/i18n` importait `react/labels` statiquement, donc les sept dictionnaires partaient dans l'accueil de chaque app quelles que soient ses `locales`, même avec `labels: false`. Mesuré sur `mister-uwh-tactic` (app fr et en) : environ 48 kB bruts de libellés dans un morceau `i18n` de 83.
  
  Les dictionnaires sont passés, pas chargés à la demande : les libellés d'un bouton ne peuvent pas arriver après lui, un `import()` resterait dans le précache du service worker, et les tests jsdom des apps (en `en-US`) rendraient un premier écran vide. Une locale déclarée sans dictionnaire rend le français et le dit en développement.
  
  `react/i18n` ne change pas de comportement : sans `labels`, il résout toujours les sept langues. Il s'appuie désormais sur `react/i18n-lite` (une seule implémentation) et accepte aussi la forme objet de `labels`.
  
  Migration : facultative, deux lignes par app. Remplacer l'import par `react/i18n-lite` et passer `labels: { en }` (une entrée par locale autre que le français). Une app qui ne fait rien garde ses sept langues, et leur poids.

## 6.36.1

### Patch Changes

- de09375: `optionalPeers` : `@testing-library/jest-dom` accepte la 8 (`^6.0.0 || ^7.0.0 || ^8.0.0`). La 8.0.0, sortie le 19/11/2026, est celle qui prend vitest 5 en charge (testing-library/jest-dom#742) ; elle exige `vitest >=5 <6`, ce que tout le parc a déjà. Rien ne change pour une app restée en 7 : la pair est optionnelle, npm ne la vérifie pas.
  
  Migration : aucune. Renovate propose la 8 dans chaque app ; elle s'installe sans toucher au `vitest-setup` du socle.

## 6.36.0

### Minor Changes

- e461c65: `react/app-shell` : nouvelle prop `navMaxVisible`, transmise au `maxVisible` de `BottomNav`. Au-delà de cinq entrées, la barre replie les suivantes sous « Plus » ; la coquille ne transmettait pas l'option et n'avait aucune prop pour la recevoir. Trois apps la contournaient pour en montrer six : miss-supatool assemble `AppHeader`, `PageContainer` et `BottomNav` à la main — la coquille elle-même —, mister-doc enveloppe sa barre, mister-uwh-tactic rend la sienne dans `beforeMain` (rail de bureau, 18/11/2026). Absente, rien ne change : le défaut de la barre (5) vaut.
  
  Migration : passer `navMaxVisible={6}` à `<AppShell>` et retirer la barre rendue à côté (mister-uwh-tactic : `beforeMain` ; miss-supatool : la coquille écrite à la main peut redevenir un `<AppShell>`). mister-doc garde sa barre enveloppée tant qu'elle porte sa transition de menu.

## 6.35.0

### Minor Changes

- `apps-catalog` : deux applications rejoignent `FAMILY_APPS`, donc la grille « Nos autres applications » de chaque app et le catalogue du hub.
  
  - **mister-contrib** (#511), catégorie `dev`, alpha : calendrier de contributions consolidé depuis plusieurs forges, anonymisé. Port 5221.
  - **mister-uwh-tactic** (#514), catégorie `sport`, alpha, à côté de miss-uwh : tableau tactique de hockey subaquatique, en 2D et en 3D. Port 5222.
  
  Les deux étaient inscrites sur `main` mais absentes de toute version publiée : le hub, qui lit le catalogue à la dernière version publiée, les rangeait dans « Dans les coulisses ». Aucune application n'a de geste à faire : la grille se met à jour à la prochaine montée du socle.

## 6.34.1

### Patch Changes

- 40066e6: `issue-report` : `currentRoute()` garde la valeur d'un paramètre quand elle dit où l'on est. 6.34.0 retirait toutes les valeurs, et miss-ticket-pwa, qui range ses écrans en `?vue=…`, ne disait plus sur lequel on signalait.
  
  Une valeur reste si c'est un mot en minuscules, composé ou non (`?vue=historique`, `?filtre=en-pause`), sous un nom qui ne porte ni secret ni texte saisi. Tout le reste devient `…` comme avant :
  
  - un nombre, un identifiant, une majuscule, un texte encodé (`?id=4821`, `?partie=ABCDEF`, `?titre=deux%20mots`) ;
  - toute valeur sous un nom qui porte un secret ou une saisie (`code`, `invite`, `pin`, `access_token`, `password`, `q`, `search`, `email`…), même lisible : `?code=bonjour` reste masqué.
  
  Le chemin et le fragment ne changent pas. Aucune application n'a de geste à faire ; un test qui figeait `?vue=…` doit attendre la valeur.

## 6.34.0

### Minor Changes

- cc9b754: `playwright-a11y` : `expectNoA11yViolationsOn` et `analyzeA11yOn` passent axe sur une liste de routes ou d'états. Une étape est un chemin (`'/reglages'`) ou `{ path?, setup?, name?, options? }`, où `setup(page)` fait les gestes qui mènent à l'état (ouvrir une feuille, remplir un champ) ; `ready(page)` attend l'écran réel après chaque navigation. Toutes les étapes sont auditées avant de conclure, et le rapport nomme chaque écran fautif. Une liste vide est refusée.
  
  `pwa-doctor` : nouvelle dette `a11y-accueil-seul` quand la spec d'accessibilité n'ouvre que l'accueil (`goto('/')`, ou la base de l'app) sans aucun geste qui change d'état. Un `goto` sur une variable ou un chemin construit la fait taire : le contrôle ne devine pas. Axe compte partout où il joue : toute spec qui importe `@axe-core/playwright` ou appelle `expectNoA11yViolations` est lue avec la spec d'accessibilité. mister-settle, par exemple, audite le formulaire de dépense et les soldes dans `depense-et-solde.spec.ts`. Relevé sur `main` le 07/11/2026 : cinq apps la portent (miss-badminton, miss-supaboss, miss-ticket-pwa, miss-uwh, mister-puzzle). miss-carbook, mister-cim10 et mister-qowa ne visitent que `/` mais atteignent leurs écrans par des clics : elles ne la portent pas. Le gabarit `templates/e2e/a11y.spec.ts` montre l'aide en commentaire.
  
  Migration : dans chacune des cinq apps, ajouter à `e2e/a11y.spec.ts` un test `expectNoA11yViolationsOn(page, AxeBuilder, expect, [...])` sur ses écrans publics, ou refuser la dette avec sa raison (`pwaDoctor.refus`) — miss-ticket-pwa n'a qu'un écran sans connexion. miss-supaboss joue le docteur en strict (`doctor-strict: true` dans sa CI), et une dette y suffit à échouer : y ajouter les écrans, ou poser le refus, DANS la PR de montée de version, sans quoi elle rougit.
- af7c42b: `react/backup-card` (nouveau) : `BackupCard`, la carte « Sauvegarde » de l'écran Réglages. Elle exporte ce que l'app lui donne (`exportData`), importe un fichier après confirmation (`importData`, facultatif ; un résultat `{ ok: false, problems }` est affiché et rien n'est écrit), dit de quand date la dernière sauvegarde, rappelle d'en faire une, et propose sur un geste de demander au navigateur de garder les données. `useBackupReminder(app)` affiche le même rappel ailleurs, par exemple à l'accueil.
  
  `backup-reminder` (nouveau) : le rappel lui-même, promu de miss-contraction, seule application qui rappelait d'exporter. Tous les sept jours (`BACKUP_REMINDER_DAYS`), tant qu'aucune sauvegarde ni aucun « plus tard » n'est récent, et jamais sur une application vide (`hasData`). L'état vit sous une clé `dwc_backup:<app>` par application, parce que l'origine est partagée.
  
  Libellés : nouveau groupe `backup`, dans les sept langues.
- 482971a: `pwa-deploy.yml` vérifie le site EN LIGNE après chaque déploiement (job `verifier`, actif par défaut). Jusqu'ici, aucune panne de production n'avait été vue par une machine : le jeu public de miss-arcade est resté cassé trois jours, trois apps ne démarraient plus hors ligne depuis des semaines, le hub a bloqué l'installation de vingt apps pendant six jours — chaque fois, un audit ou le hasard.
  
  - Le job attend que `<page_url>version.json` porte le commit déployé (`versionPlugin`), `verify-timeout` minutes au plus (10). Sans `version.json`, la page est visitée quand même, avec un avertissement.
  - Puis Chromium ouvre la page, service worker bloqué, cache du CDN contourné, et exige : que React ait monté (le contenu servi aux robots `[data-dwc="served-content"]` a disparu et une racine React a rendu un élément, ou `verify-selector` est visible), aucune violation CSP appliquée, aucune requête de même origine en échec (≥ 400). Un échec rend le run rouge ; capture et rapport en artefact `verification-apres-deploiement`.
  - La visite est en lecture seule : analytique, création de session et écritures vers un tiers sont bloquées.
  - En option, `verify-e2e: true` joue les specs `@critical` (`verify-e2e-grep`) contre l'URL publiée : le `baseURL` de `playwright.config.*` est remplacé, son `webServer` retiré. Les specs doivent naviguer en relatif (`./`) et rester sans écriture.
  - IndexNow ne signale plus qu'un déploiement vérifié (ou dont la vérification est éteinte).
  
  Jouée le 07/11/2026 sur les vingt-trois apps publiées : toutes vertes, sans un avertissement. Migration : aucune — chaque app l'a à la prochaine publication (étiquette `v6`). `verify: false` l'éteint ; `verify-selector` la précise.
- af7c42b: `pwa-doctor` : nouveau **défaut** `stockage-clear`. Un `localStorage.clear()` ou `sessionStorage.clear()` dans le code de l'app (tests et e2e exclus) efface les données de TOUTES les applications servies depuis `mister-guiiug.github.io`, pas seulement les siennes. Relevé le 07/11/2026 dans mister-molkky : « Tout effacer » vidait aussi le journal de contractions et les carnets des applications sœurs (corrigé par mister-molkky#161).
  
  La correction : retirer ses seules clés, par le `clear()` du `Store` préfixé (`storage`, `versioned-store`) ou une boucle sur son préfixe.
- 482971a: `pwa-supabase-keepalive.yml` : sonde anonyme optionnelle (`anon-probe`). Le ping ne lit que `keep_alive` ; pendant trois jours, jusqu'au 07/11/2026, le jeu public de miss-arcade a renvoyé 401 à tout visiteur anonyme (une politique RLS appelait une fonction que `anon` ne peut pas exécuter), et le keep-alive restait vert.
  
  - `anon-probe: 'rest/v1/<table>?select=…'` lit ce chemin avec la même clé anon, après le ping. Rouge sur 401/403, avec la cause recopiée de PostgREST, et sur tout autre code que 200.
  - `anon-probe-nonempty: true` exige en plus une réponse non vide : une RLS qui filtre tout rend `[]` en 200.
  - Sans l'entrée, rien ne change.
  
  Migration : facultative — poser `anon-probe` dans le caller des apps dont un visiteur anonyme lit des données (miss-arcade d'abord : `rest/v1/tenants?select=id&slug=eq.demo&published=eq.true&limit=1`).
- cc9b754: `pwaSeoPlugin` : `llms.txt` est écrit par défaut (`llms: true`), au format de llmstxt.org. L'option existait, éteinte, et aucune app ne l'activait : la racine et les vingt-trois sites répondaient 404, dernier point P1 ouvert des audits SEO/GEO du 28/09 et du 06/11. Google ne s'en sert pas et la convention est inégalement lue, mais le fichier ne coûte rien, ne s'affiche nulle part, échappe déjà au repli de navigation du worker et n'entre pas au précache.
  
  `defaultLlmsTxt` passe au format de la convention — des liens Markdown (`- [Miss Dice](https://…/miss-dice/)`, `- [Code source](…)`) au lieu de « Application : URL » — et liste les pages de contenu écrites par le build dans une section « Guides », chacune avec sa description : ce sont les seules pages de l'app qu'un agent lise sans exécuter de JavaScript.
  
  Migration : aucune. `llms: false` coupe le fichier, une chaîne le remplace, comme avant.
- af7c42b: Nouveau workflow réutilisable `pwa-supabase-backup.yml` : un `pg_dump` (format custom, schémas `public,auth` par défaut) chiffré en AES-256 avec `gpg --symmetric`, puis rangé en artefact du run (35 jours par défaut). Au 07/11/2026, aucun dépôt du parc ne sauvegardait sa base : le keep-alive empêche la pause, pas la perte.
  
  Le chiffrement est obligatoire. Les artefacts d'un dépôt public se téléchargent par n'importe quel compte GitHub connecté, et un dump contient des données personnelles. Le workflow échoue si `SUPABASE_DB_URL` ou `BACKUP_PASSPHRASE` manque, si la phrase de passe fait moins de 20 caractères, ou si le dump fait moins de 1 Ko (base en pause ou schémas inexistants). Il ne réussit jamais sans avoir sauvegardé.
- cc9b754: `issue-report` et `AppFooter` : signaler sans compte GitHub, et proposer une idée. `issues/new` exige un compte : au relevé du 07/11/2026, aucune issue du compte n'avait jamais été écrite par un utilisateur des applications, dont les publics (médecins, trésoriers, parents) n'en ont pas.
  
  - `issue-report` exporte `issueReportMailto` / `currentIssueReportMailto` : un `mailto:` prérempli avec le même contexte que le gabarit d'anomalie (application, version et commit, environnement, écran), une consigne en tête et deux lignes pour écrire. `emailAddress` n'accepte qu'une adresse (`mailto:` retiré) : une URL ou un nom ne produisent aucun lien. `featureRequestUrl` et `FEATURE_TEMPLATE` visent le gabarit `feature.yml` du dépôt `.github` du compte.
  - `AppFooter issues` ajoute « Signaler par e-mail » juste après « Signaler un problème », adressé à `VITE_PRIVACY_CONTACT` (lu comme `PrivacyNotice` le lit : la prop `contact` l'emporte, `null` retire le lien, `env` sert aux tests), puis « Proposer une idée » (`issues: { idea: false }` le retire ; jamais en double d'un signalement déjà pointé sur `feature.yml`). Le lien GitHub garde son libellé et sa place.
  - Libellés dans les sept langues (`footer.issuesMail`, `footer.idea`, `footer.mailSubject`, `footer.mailIntro`) ; un dictionnaire d'app qui ne les a pas retombe sur le français. Deux rôles d'icône, `mail` et `idea` (`Mail` et `Lightbulb` chez lucide), et les marqueurs `footer-mail` / `footer-idea` habillés comme `footer-issues`.
  
  Rien ne change pour une app sans `issues`. Une app avec `issues` gagne le lien d'idée ; le courrier en plus si son `VITE_PRIVACY_CONTACT` est une adresse — c'est le cas des dix-sept dépôts qui l'ont posé.
  
  Migration : aucune pour les huit apps qui montent `AppFooter issues`. Celles qui composent leur propre lien avec `currentIssueReportUrl` (miss-badminton, miss-contraction, miss-dice, mister-puzzle) peuvent ajouter `currentIssueReportMailto({ to: import.meta.env.VITE_PRIVACY_CONTACT, app: '<id>' })` et `featureRequestUrl({ repoUrl })` à côté. Une app sous `lucideIconSet` peut passer `mail: Mail, idea: Lightbulb`.
- af7c42b: `persistent-storage` (nouveau) : `requestPersistentStorage()`, `isStoragePersisted()`, `storageEstimate()`. Sans stockage persistant, le navigateur peut évincer les données de l'origine pour faire de la place, et Safari les efface après sept jours sans visite tant que l'application n'est pas installée. Les applications du parc partagent l'origine : un effacement les emporte toutes. Au 07/11/2026, aucune ne le demandait.
  
  Chaque fonction rend `null` quand l'API manque ou lève ; `requestPersistentStorage()` ne redemande pas ce qui est déjà accordé (Firefox reposerait la question).
  
  `react/use-install-prompt` : `useInstallPrompt` demande le stockage persistant quand l'application vient d'être installée (`appinstalled`). Chromium l'accorde alors sans invite. Rien n'est demandé au chargement.

### Patch Changes

- 4a90f32: `issue-report` : `currentRoute()`, donc `currentIssueReportUrl()` et le lien « Signaler un problème » d'`AppFooter`, ne recopie plus de secret de l'adresse dans l'issue, qui est PUBLIQUE. Avant, la requête et le fragment partaient tels quels. Relevé du 07/11/2026 :
  
  - miss-carbook garde son jeton d'invitation dans `?invite=…` quand l'acceptation échoue, c'est-à-dire précisément au moment où l'on signale un problème ;
  - mister-settle (`#/invitation/<jeton>`), mister-miss-koh (`#/partage/…/<jeton>`) et miss-holi-voyage (`#/rejoindre/<code>`) le portent dans la route ;
  - un retour d'authentification peut porter `#access_token=…`.
  
  Ce qui est gardé, segment par segment : un chemin lisible, c'est-à-dire un mot en minuscules ou un segment de moins de 6 caractères. Tout autre segment (code, UUID, jeton) devient `…`. Les paramètres gardent leur nom et perdent leur valeur. La route d'une application en `#` passe au même filtre, et un fragment qui n'est pas une route est retiré.
  
  Aucune application n'a de geste à faire : la montée suffit.

## 6.33.0

### Minor Changes

- 0a81b6c: `react/app-shell` : nouvelle prop `navNavigate`, transmise au `navigate` de `BottomNav`. Avec des routes paresseuses, react-router navigue dans une transition et le repli de Suspense ne paraît jamais : la barre doit piloter la navigation pour dire qu'elle charge (`pwa-doctor`, `nav-attente`). La coquille ne transmettait pas `navigate` et n'avait aucune prop pour le recevoir. Une app sous `AppShell` n'avait donc que le refus motivé ; miss-arcade a dû y recourir (07/11/2026).
  
  `pwa-doctor` reconnaît `navNavigate={…}` comme remède à `nav-attente`, et son conseil le cite.
  
  Migration : passer `navNavigate={navigate}` (le `useNavigate()` de react-router) à `<AppShell>`, puis retirer le refus `nav-attente` de `pwaDoctor.refus` s'il y en avait un (miss-arcade).
- 36dc24e: `csv` : le dialecte `excel-fr` neutralise les formules (option `neutralizeFormulas`). Toute cellule de texte qui commence par `=`, `+`, `-`, `@`, une tabulation ou un retour chariot reçoit une apostrophe en tête, pour qu'Excel ne l'exécute pas (« CSV injection », OWASP). Relevé par miss-arcade (07/11/2026) : les contacts d'un stand sont saisis par des visiteurs, puis ouverts dans l'Excel de l'organisateur, où une cellule `=HYPERLINK(…)` devenait un lien actif.
  
  Un nombre négatif écrit en texte (« -12 », « -0,5 ») passe intact, tout comme les nombres, dates et booléens typés. Le « + » n'a pas cette exception : « +33612345678 » est un téléphone, et sans apostrophe Excel le lirait comme un nombre, sans son « + » (et en notation scientifique au-delà de onze chiffres). `rfc4180` et `unix`, lus par une machine, ne changent pas ; l'option force l'un ou l'autre comportement dans tous les dialectes.
  
  Une application qui neutralisait elle-même (miss-arcade, `neutralizeFormula` dans `admin/leads-csv.ts`) peut retirer sa fonction après la montée : une cellule déjà préfixée commence par une apostrophe et n'est pas préfixée deux fois.

### Patch Changes

- b4e27b3: `vite-csp` : un paquet qui porte sa propre copie de zod la reçoit au build, au lieu du zod de l'application. L'alias `/^zod$/` de `cspPlugin` réécrivait TOUT `import … from 'zod'` vers le module `jitless`, qui réexporte le zod de l'app. Sur miss-devises (07/11/2026), CopilotKit, `@ag-ui/client` et `@a2ui/web_core` embarquent zod 3 dans leur `node_modules` et recevaient zod 4. Le copilote plantait au chargement (« Cannot read properties of undefined (reading 'call') »), en production seulement.
  
  `resolveId` voit l'importeur du module virtuel. Si Node donnerait à cet importeur un autre zod que celui de l'app, il rend l'entrée ES de cette copie. Le code de l'application, et tout paquet qui partage son zod, gardent le module `jitless`. L'alias reste en place, et le plugin reste sans `enforce: 'pre'`.
  
  Une application qui contournait le défaut par un greffon local (miss-devises, `zodDeChaquePaquet`) peut le retirer après la montée.
- 36dc24e: `react/net` : `isTransientMessage` lit les codes de Node (`ECONNREFUSED`, `ECONNRESET`, `ENOTFOUND`) comme des mots, plus à l'intérieur d'un mot. Relevé par miss-arcade (07/11/2026) : « borne non reconnue », le refus 403 d'un jeton révoqué, contient « econn » (r-econn-ue). Il était classé coupure réseau, donc rejoué sans fin par une file d'envoi qui s'en servait comme `shouldRetry`. « Utilisateur non reconnu » ou « code non reconnu » tombaient dans le même piège.
- 36dc24e: `sync-queue` : deux corrections relevées par miss-arcade (07/11/2026).
  
  **`flush()` pendant un drain rend la promesse du drain en cours**, au lieu de `{ done: 0 }` tout de suite. Ce drain relit la file à chaque tour et emporte aussi ce qui a été enfilé entre-temps : `await flush()` veut désormais dire « la file a été poussée ». C'est ce que lisaient déjà trois consommateurs, à tort jusqu'ici : miss-uwh pousse avant de tirer l'état du serveur, miss-lookhouse écrit `flush().then(tirerSiDu)`, et le `drained` du squelette (et de miss-holi-voyage) était remplacé à chaque écriture par la promesse vide. Il n'y a toujours qu'un drain à la fois.
  
  **Une file effacée du stockage ne ressort plus de la mémoire.** Le reflet mémoire servait de valeur par défaut à chaque lecture. Après « Supprimer mes données » (effacement par préfixe), la file revenait donc au tour suivant et partait vers le serveur avec ce que l'utilisateur venait d'effacer. Le reflet ne sert plus qu'après une écriture refusée (quota, mode privé), son seul rôle.
- 36dc24e: `versioned-store` : la graine (`seed`) est tirée une fois par magasin et rendue en copie, au lieu d'être recalculée à chaque `load()`. Relevé par miss-arcade (07/11/2026) : tant que rien n'était écrit, une graine aux identifiants aléatoires ou datée (`new Date()`) changeait d'une lecture à l'autre. Une administration ouverte puis enregistrée sur un appareil vierge se voyait refuser « modifiée ailleurs ». Vitest ne le voyait pas (deux lectures dans la même milliseconde), l'e2e si.
  
  `clear()` oublie la graine tirée : la suivante est neuve. Une graine qui ne se copie pas (fonction, instance de classe) garde l'ancien comportement. La stabilité vaut le temps de la page : si d'autres données renvoient aux identifiants de la graine, l'application l'écrit à la première lecture (`save(load())`).

## 6.32.2

### Patch Changes

- 91695b2: `slugify` rogne les tirets de bord par `slice`, et non plus par l'expression `/^-+|-+$/`, que CodeQL classait en ReDoS polynomial (`js/polynomial-redos`, gravité élevée). Le résultat ne change pas, comparé sur 200 000 entrées tirées au hasard : la ligne précédente réduit déjà toute suite de séparateurs à un seul tiret, ce qui rendait l'expression inoffensive ici et permet de n'en retirer qu'un de chaque côté.

## 6.32.1

### Patch Changes

- 3d2a1b2: `vite-pwa` : `googleFontsCaching()` est déclarée avec la forme de ses règles, au lieu de `Array<Record<string, unknown>>`. Publiée ainsi en 6.32.0, la déclaration faisait échouer le `tsc -b` des applications qui étalaient ces règles dans `workbox.runtimeCaching` (« not assignable to type 'RuntimeCaching[]' »). Sept apps sur vingt-deux l'ont vu au premier build.
  
  `types/vue-du-consommateur.d.ts` vérifie désormais, à chaque `typecheck` du socle, que ce que `vite-pwa` déclare est assignable à ce que Workbox et Rolldown attendent. Un miroir minimal remplace leurs types, dont le socle ne dépend pas. La garde échoue sur l'ancienne déclaration.

## 6.32.0

### Minor Changes

- 5251719: Cinq gestes que plusieurs applications écrivaient chacune de leur côté entrent dans le socle. Ils ont été relevés dans le code de `main` des 24 applications, le 06/11/2026.
  
  - **Le morceau Sentry** (`vite-pwa`, promu de dix-huit apps). Quatre pièces le composent. `sentryChunkFileNames` lui donne un nom sans empreinte, que les déploiements ne cassent plus. `withoutSentryPreload` le retire des préchargements de l'entrée. `sentryGlobIgnores()` le sort du précache. `sentryChunkGroups()` prend React dans un groupe de priorité plus haute : sans lui, `@sentry/react` entraînait React dans `sentry.js`, et mister-qowa, mister-settle et miss-ticket-pwa ne démarraient plus hors ligne (05/11/2026). `pwaWorkbox` sort désormais ce morceau du précache par défaut.
  - **Le silence du réseau n'est pas une déconnexion** (`auth/stored-session`, `auth/supabase`, promu de quatre apps). `ignoreOfflineSignOut(session, client)` reconnaît l'évènement sans session qu'émet Supabase quand le renouvellement du jeton échoue hors ligne, alors que la session est encore rangée. **`supabaseAuthAdapter` l'applique** à `onAuthStateChange` : l'app n'éjecte plus son utilisateur au bout d'une demi-minute hors ligne. Une vraie déconnexion efface d'abord la session, et passe.
  - **La session sans attendre le réseau** (`auth/supabase`, promu de cinq apps). `readSupabaseSession(client, { timeoutMs })` rend `{ session, fromStorage }` : le stockage hors ligne, `getSession()` borné en ligne, le stockage si l'appel lève. C'est la lecture de l'adaptateur, désormais exportée.
  - **Le projet Supabase dans la CSP** (`vite-csp`, promu de douze apps). Comme le DSN de Sentry, `VITE_SUPABASE_URL` résolue par Vite vaut déclaration, sans option à poser. L'origine **exacte** du projet s'ajoute à `connect-src`, avec sa websocket, et à `img-src`. Dix apps passaient des jokers (`https://*.supabase.co`) qui ouvraient la politique à tous les projets Supabase.
  - **Les polices Google hors ligne** (`vite-pwa`, promu de six apps). `googleFontsCaching()` rend les deux règles de la recette Workbox. `pwaWorkbox` les pose par défaut ; `googleFonts: false` pour s'en passer.

## 6.31.0

### Minor Changes

- 1353dd9: `supabase-client` : la case de session se connaît avant le SDK. Il y a deux ajouts : `storageKey()` sur la fabrique, et la fonction `supabaseStorageKey(url)`.
  
  Toute la famille est servie depuis une seule origine, donc avec un seul `localStorage`. Depuis la 6.30.0, `storedSupabaseSession(client)` lit la session de CE projet sous la case que nomme le client (`client.auth.storageKey`). Une app qui charge le SDK à la demande passe cependant à `supabaseAuthAdapter` une enveloppe, objet ou `Proxy`, qui ne connaît pas cette case. Au démarrage hors ligne, le SDK n'est pas là pour la dire, et l'adaptateur retombait sur la première case `sb-*` venue, peut-être celle d'une autre app.
  
  - **Promu de trois apps.** miss-holi-voyage, miss-lookhouse et mister-settle recalculaient chacune la case depuis `VITE_SUPABASE_URL` (`sb-<premier label de l'hôte>-auth-token`, la formule de supabase-js 2.118.0). Chacune confrontait sa formule au SDK installé.
  - **`storageKey()`** rend la case sans charger le SDK : celle de `auth.storageKey` (ou `clientOptions.auth.storageKey`) si l'app l'impose, sinon celle que le SDK dériverait de l'URL. Sans URL, elle rend `null`.
  - **La fabrique passe cette case à `createClient`.** Le nom annoncé et le nom écrit sont donc le même par construction, quoi que fasse une version future du SDK. Aujourd'hui, c'est exactement son défaut : aucune session rangée ne change de case, et personne n'est déconnecté.
  - **Mode d'emploi** : dans l'enveloppe, `if (methode === 'storageKey') return supabase.storageKey();`. Sans fabrique sous la main, `supabaseStorageKey(url)` fait le même calcul.

## 6.30.0

### Minor Changes

- 6f57b66: `pwa-doctor` : nouveau contrôle **`entree-hors-precache`** (famille « build », niveau **défaut**). Il signale tout morceau JS que la page importe STATIQUEMENT au démarrage et que le service worker ne précache pas : hors ligne, ce fichier manque, l'import échoue et l'app ne démarre pas.
  
  Relevé le 05/11/2026 en rechargeant la production hors ligne : mister-qowa, mister-settle et miss-ticket-pwa ne démarraient plus. Dix-huit apps publiées nomment leur morceau Sentry `assets/sentry.js` et l'excluent du précache (`globIgnores`). Chez ces trois-là, Rolldown y avait rangé React, et l'entrée commençait par `import{n}from"./sentry.js"`. Ni le docteur, ni le budget, ni les e2e ne l'avaient vu.
  
  - **Ce qui est lu** : `dist/` après le build. On part du `<script type="module">` d'`index.html` et de ses `modulepreload`, on suit les imports statiques de fichier en fichier (`import … from`, `import "…"`, `export … from`, minifiés ou non), et on cherche chaque morceau atteint dans le manifeste Workbox de `sw.js` ou des scripts qu'il charge.
  - **Ce qui n'est pas suivi** : les `import()`. C'est par eux que Sentry doit arriver, et ce qu'ils chargent peut rester hors précache.
  - **Le message** nomme le fichier et la chaîne d'import qui l'amène au démarrage (`index.html → index-….js → sentry.js`). La piste : le motif `globIgnores` qui l'exclut, ou le regroupement (`manualChunks` / `advancedChunks`) qui y range du code de l'entrée.
  - **Sans service worker**, ou quand son manifeste ne se lit pas, le contrôle ne dit rien. Il obéit à `pwaDoctor.refus` comme les autres.
  
  **Les apps concernées passent au rouge.** C'est un défaut : il fait échouer `pwa-doctor`, avec ou sans `--strict`, partout où il tourne (`run-doctor: true` de `pwa-ci.yml`, `postbuild`). Vérifié sur la production des 22 apps publiées avec un service worker : les trois apps ci-dessus sont signalées, et aucune autre. Les quinze autres apps qui excluent `sentry.js` ne le chargent que par `import()`. Elles restent saines tant que Rolldown n'y range rien d'autre, et c'est ce que le contrôle surveille désormais.
  
  `chunk-hors-precache` lit le même manifeste, désormais aussi dans les scripts que charge le worker.
- c233451: `auth/stored-session` : `storedSupabaseSession(client)` lit la session de **ce** projet, et plus la première case `sb-*-auth-token` venue.
  
  Toute la famille est servie depuis `mister-guiiug.github.io`, donc avec un seul `localStorage`. Sur un appareil qui sert à deux apps Supabase du parc, deux cases cohabitent, et la lecture par motif pouvait rendre celle de l'autre app. Relevé le 05/11/2026 par l'audit hors ligne : hors ligne, une app pouvait ouvrir son écran sous l'utilisateur d'une autre. Une vraie déconnexion pouvait aussi passer pour un renouvellement de jeton abandonné, parce qu'une autre app avait encore sa session.
  
  - **Avec le client**, le nom de case est celui que le SDK a choisi, lu dans `client.auth.storageKey` : ni recalculé depuis l'URL, ni imposé. Un `storageKey` explicite est suivi. Si cette case est vide, la réponse est `null`, même quand une autre app a sa session à côté.
  - **`supabaseAuthAdapter`** passe son client. Les apps qui s'en servent sont corrigées en montant le socle, sans changer de code.
  - **Sans argument**, ou avec un client qui ne dit pas sa case (client simulé de test), la lecture par motif reste, ambiguë comme avant. Les appels directs sont à migrer : `storedSupabaseSession()` devient `storedSupabaseSession(supabase)`. Ils sont relevés dans miss-uwh et mister-doc (`AuthContext.tsx`), miss-lookhouse (`auth/index.ts`) et mister-settle (`sessionUserId.ts`).

## 6.29.1

### Patch Changes

- 3e746e4: `PrivacyNotice` (habillage de `components.css`) : le panneau prend toute la largeur offerte au lieu de tomber à 0 px. Depuis 6.29.0, il est son propre conteneur de requêtes (`container-type: inline-size`), et son contenu ne compte donc plus dans sa largeur : un parent qui ajuste ses enfants à leur contenu (`flex-col items-center`, rangée flex) le réduisait à rien. Relevé dans le pied de page de mister-puzzle : 0 px, le texte débordant sur une colonne de 140 px. Il pose désormais `inline-size: stretch` (`100%` en repli), marges déduites ; un `max-width` d'app le borne toujours. Un test de `components.css` exige qu'un conteneur de requêtes porte sa largeur.

## 6.29.0

### Minor Changes

- 287df10: `PrivacyNotice` se monte en une ligne : il lit seul les mentions que le dépôt pose en variables, et ne décrit que ce qui a lieu.
  
  Relevé du 04/11/2026 : vingt et une applications montent `ConsentSection`, plusieurs passent déjà les quatre `VITE_PRIVACY_*` à leur build, et **aucune** ne montait ce panneau. La première à le faire (miss-contraction) a dû écrire vingt-cinq lignes : lire les variables, convertir la durée, vérifier la clé. Les recopier vingt fois aurait fait vingt copies d'une même logique.
  
  - **Les mentions viennent de l'environnement** quand aucune prop ne les donne : `VITE_PRIVACY_CONTROLLER`, `VITE_PRIVACY_CONTACT`, `VITE_PRIVACY_RETENTION_MONTHS`, `VITE_PRIVACY_ERROR_BASIS` et `VITE_SENTRY_DSN`. Le socle lit l'environnement Vite du bundle lui-même, comme `createSupabaseClientFactory` depuis la 6.28.5 ; la prop `env` le remplace, et sert aux tests d'app (`env: import.meta.env`, sur lequel `vi.stubEnv` agit). Une prop l'emporte toujours sur la variable.
  - **Une durée posée vide reste une mention manquante**, jamais « 0 mois » (`Number('')` vaut 0).
  - **La mesure d'audience n'est décrite que si elle a lieu** : si `parsePosthogKey` accepte la clé (prop `posthogKey`, sinon `VITE_POSTHOG_KEY`), la règle même d'`initAnalytics`. Les rapports d'erreur suivent déjà la même règle avec le DSN. Sans l'un ni l'autre, le panneau ne rend rien. **Changement de comportement** : un panneau monté sans clé, qui décrivait jusqu'ici une mesure inexistante, ne la décrit plus.
  - **La clé lue dans l'environnement n'arme pas la sortie** : seule une `posthogKey` passée en prop affiche `ConsentSettings`. Les apps qui montent `ConsentSection` à côté n'ont donc pas de second bouton.
  - **`headingLevel` et `titleClassName`**, comme `ConsentSection` : un `h2` fixe, posé dans un écran de réglages aux sections en `h3`, devenait le frère du titre de l'écran.
  - **Deux colonnes selon la largeur du panneau, plus selon celle de l'écran** (`@container`, au-delà de 36rem). Sur miss-contraction, la carte plafonnait à 470 px sur un écran de bureau, et les descriptions tenaient dans 195 px. Le panneau devient son propre conteneur (`container-type: inline-size`) : dans une rangée flex qui le dimensionnerait à son contenu, lui donner une largeur.

## 6.28.5

### Patch Changes

- 38023b0: `createSupabaseClientFactory` lit l'environnement Vite du bundle quand l'app ne passe pas `env`. Il lisait `{}`, sur la croyance que Vite ne remplace `import.meta.env` que dans le code de l'application : c'est faux, il le substitue aussi dans les dépendances, en build comme en développement. Trois applications nées du squelette, qui ne passait pas `env`, affichaient « configuration manquante » en production alors que l'adresse du projet était dans le bundle (mister-settle, miss-holi-voyage, miss-arcade). Un `env` passé l'emporte toujours ; hors de Vite (Node, Vitest), rien ne change.

## 6.28.4

### Patch Changes

- d0b0b75: IndexNow : le job `indexnow` de `pwa-deploy.yml` envoie aussi la liste à `www.bing.com/indexnow`, en plus du relais `api.indexnow.org` qui perdait des envois quand plusieurs apps signalaient presque en même temps. Chaque réponse sort en annotation (`::notice::`).

## 6.28.3

### Patch Changes

- Catalogue : `miss-holi-voyage` remonte en `loisirs` (avec family-map et miss-koh), après le passage temporaire en `outils`.

## 6.28.2

### Patch Changes

- Catalogue : miss-supaboss, mister-miss-koh et miss-devises en stable ; mister-settle en beta ; miss-arcade confirmée jeux/alpha ; miss-holi-voyage en outils/alpha. Compagnons (thèmes, SEO) pour arcade et holi-voyage.
- 6439ca5: `cspPlugin` garde toujours `'self'` en `connect-src`, et le dit au build quand l'app l'avait omis. Une liste `connectSrc` remplace le défaut : miss-devises ne reprenait pas `'self'`, la sonde de `sw-update` (requête `HEAD` vers la page) et la websocket du rechargement à chaud de Vite étaient refusées par la CSP. « Forcer la mise à jour » ne purgeait plus, même en ligne (corrigé côté sonde par la 6.28.1 ; ceci ferme la porte côté politique). `'none'` cède la place à `'self'`.
- 70b1383: Node 26.13.0 par défaut, au lieu de 26.10.0 : l'action `setup-pwa`, les cinq workflows réutilisables (`pwa-ci`, `pwa-deploy`, `pwa-lighthouse`, `pwa-worker-deploy`, `npm-publish`), le gabarit `.nvmrc` et le conseil `nvmrc` de `pwa-doctor`. Node 26.13.0 embarque npm 11.20.0. Les apps qui n'écrivent pas `node-version` passent à 26.13.0 dès que l'étiquette `v6` avance, sans rien changer chez elles.

## 6.28.1

### Patch Changes

- 740e864: `pwa-supabase-keepalive.yml` dit pourquoi le ping échoue. Relevé sur mister-settle, rouge chaque jour du 18 au 26/10/2026 : le projet Supabase n'existait plus dans le DNS, et l'étape s'arrêtait sur « exit code 6 », sans rien dire de la cause.
  
  - **Projet absent du DNS** (curl, code 6) : « Projet Supabase introuvable ». Le message dit quoi faire : restaurer un projet en pause depuis le tableau de bord, ou mettre à jour `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` après une suppression.
  - **Autre échec réseau** : « Projet Supabase injoignable », avec le code de curl.
  - Le message ne recopie pas l'adresse du projet, qui vient d'un secret.
- f0c0e08: `applyUpdate` ne se croit plus hors connexion quand la CSP de la page refuse la sonde. Régression de la 6.28.0, relevée le 26/10/2026 par l'e2e de miss-devises : son `connect-src` ne liste pas `'self'`, la requête `HEAD` vers la page était refusée, et « Forcer la mise à jour » ne purgeait plus jamais, même en ligne.
  
  - **Deux sondes courent ensemble, et une seule réponse suffit :** la requête `HEAD`, et `registration.update()`. Ce dernier retélécharge le script du worker, et le navigateur le fait hors de la CSP de la page.
  - **Sans réseau, les deux échouent :** la purge reste refusée hors connexion.
  - Vérifié sur miss-devises en ligne, CSP en place : la 6.28.0 rendait `'offline'`, la correction purge et recharge sur `?_t=`.

## 6.28.0

### Minor Changes

- be1a815: `applyUpdate` ne purge plus hors connexion. Signalé en usage le 26/10/2026 sur toutes les apps : réseau coupé, Réglages, « Recharger l'application ». La recherche de mise à jour échouait sans bruit, et la purge partait : worker désinscrit, caches vidés, puis une page d'erreur réseau jusqu'au retour du réseau.
  
  - **La purge n'a lieu que si l'origine répond** à une requête `HEAD` vers la page courante. `navigator.onLine` ne suffit pas : il dit vrai sur un Wi-Fi sans accès. Une réponse venue d'une autre origine, celle d'un portail captif, ne compte pas.
  - **Hors connexion, `applyUpdate` rend `'offline'`.** Le worker et les caches restent en place, et la page se recharge à son adresse, sans anti-cache. L'activation d'un worker qui attend reste possible : il est déjà téléchargé.
  - **Nouvelles options :** `reloadWhenOffline` (défaut `true`) et `probeTimeoutMs` (défaut 800 ms).
  - **`useUpdatePrompt` et `UpdateButton` ne rechargent pas hors connexion.** Le hook expose `offline`, et le bouton affiche le nouveau libellé `update.forceOffline`, traduit dans les huit langues.
  
  La purge d'une app n'emporte plus le worker du hub. Sa portée `/` couvre toutes les pages de l'origine, et il était pris pour celui de l'app.
  
  - **Seul le worker qui contrôle la page est désinscrit**, celui de la portée la plus précise. `unregisterServiceWorkers` suit la même règle.
  - **Un cache est épargné quand son nom FINIT par la portée d'un autre worker.** Avant, il suffisait que le nom la CONTIENNE : la portée du hub étant le début de toutes les autres, une app qui purgeait n'effaçait plus son propre précache.

## 6.27.0

### Minor Changes

- 86032eb: `react/rive` : le chargement se signale, et un fichier refusé rend le repli.
  
  - `onLoad` (nouveau) : appelé quand l'animation est prête — le moment de
    retirer ce que l'app montrait à sa place. mister-miss-koh appelait
    `useRive` elle-même pour le savoir.
  - Un `.riv` absent ou corrompu rend désormais le `fallback` et appelle
    `onError`. Le moteur ne le lève pas (il émet `onLoadError` et garde une
    toile vide) : la promesse « repli garanti » était fausse pour ce cas, et
    miss-badminton lisait les quatre premiers octets du fichier pour s'en
    prémunir.
  - Le composant est construit sur `useRive` plutôt que pris dans l'espace de
    noms du paquet, où `Rive` désigne selon le bundler la classe du moteur
    canvas et non le composant React.
  - Une seule state machine part au moteur au singulier (`stateMachine`) :
    le pluriel est déprécié depuis le moteur 2.43. D'où la peer optionnelle
    `@rive-app/react-canvas` relevée à `^4.36.0` (tout le parc y est).
  - Un `src` qui change recrée l'instance : le moteur ne rechargeait pas un
    fichier changé sous lui.

## 6.26.1

### Patch Changes

- b403364: `pwaManifest` pose l'`id` du manifeste en URL absolue (`https://mister-guiiug.github.io/<app>/`), comme le hub : même identité WebAPK si le chemin du fichier manifeste change. `scope` et `start_url` restent des chemins.
  
  `pwa-doctor` signale en dette un `id` encore relatif (`manifest-id-absolu`). `probe-sites --hub [--strict]` sonde le manifeste publié du catalogue et échoue si sa portée vaut `/` ou préfixe une app — la régression Android « déjà installée » quand le hub couvre toute l'origine.
- 130fb7a: `themes` : six palettes du catalogue reprennent les couleurs que leurs apps peignent vraiment (pont `--dwc-*`, mesuré en ligne le 07/10/2026). Le catalogue décrivait encore du blanc sur des primaires que les apps avaient déjà foncées : mister-doc (#0d9488, 3,7:1), mister-footcoach (#16a34a, 3,3:1), miss-ticket-pwa (#f43f5e, 3,7:1), miss-supatool (encre #052b1c, 4,4:1), miss-dice en sombre (#7c5cf6, 4,5:1 tout juste) et miss-supaboss, dont le vert de texte passe à #066a44 (miss-supaboss#142). Le showroom, qui peint ces palettes, les montrait sous le seuil AA.
  
  L'encre posée sur la primaire (`primaryContrast`) doit désormais tenir 4,5:1, et non plus 3:1 : c'est le libellé du bouton primaire, du bouton de confirmation, de la pastille de la barre basse. Une palette qui ne le tient pas fait échouer le test.
  
  Aucune app ne lit ces valeurs aujourd'hui (aucune ne passe `appId` à `ThemeProvider`, toutes donnent `themeColor` à `pwaManifest`) : la montée ne change rien à leur rendu.

## 6.26.0

### Minor Changes

- 6b6b7d9: Chaque entrée de `FAMILY_APPS` porte désormais `descriptionEn`, la traduction anglaise de sa `description`. Le champ est obligatoire : un test du catalogue refuse une app qui n'en a pas, ou dont la traduction recopie le français.
  
  Ces traductions vivaient dans le hub (`scripts/descriptions-en.mjs` de `mister-guiiug.github.io`), loin de l'entrée qu'elles traduisent. Une app ajoutée au catalogue n'y laissait qu'un avertissement de construction, et paraissait en français sur la page anglaise. Le hub les lira ici, et sa construction échouera sans elles.
  
  Rien à changer dans les apps : le champ s'ajoute, aucun n'est retiré. `FamilyApps` peut s'en servir pour une app servie en anglais.

## 6.25.0

### Minor Changes

- 29af9c6: `command` : la recherche Ctrl+K des pages HTML du parc devient un sous-chemin publié (`@mister-guiiug/dev-pwa-config/command`, types dans `command.d.ts`). Raccourcis Ctrl/Cmd+K et « / », combobox ARIA (`aria-activedescendant`, flèches, Échap), filtrage sans diacritiques, aucune dépendance et aucun accès au DOM au chargement. Promu de la mécanique que portaient déjà trois pages : le showroom, parc-dashboard et le hub.
  
  Le module est entré avec #441, fusionnée sans changeset : ni la 6.24.0 ni l'étiquette `v6` ne le contiennent. Cette version le livre. Le hub (`mister-guiiug.github.io`) en dépend déjà : son build copie `command.js` à la racine du site. Le showroom, lui, en embarque désormais sa propre copie engendrée (`showroom/command.js`) au lieu d'importer `../command.js`, qui sur Pages visait la copie du hub.

### Patch Changes

- 6527b3e: `FamilyApps` : le nom accessible d'une carte est désormais son texte visible (nom, maturité, description). Un `aria-label` court, le nom et la maturité suivis de « nouvel onglet », le remplaçait : la description visible manquait au nom (WCAG 2.5.3, relevé par Lighthouse sur le showroom), et ce libellé restait en français dans toutes les langues. L'ouverture dans un nouvel onglet passe en description, par `title`, traduite dans les sept langues (nouveau libellé `apps.newTab`). Aucun changement visuel.
- 96e6fb1: `Sparkline` ne fait plus avertir React. Le trait passait `'stroke-width'`, `'stroke-linecap'` et `'stroke-linejoin'` en kebab-case : le SVG rendu était juste, mais React signalait chaque attribut à chaque rendu (« Invalid DOM property `stroke-width`. Did you mean `strokeWidth`? »), soit trois erreurs par graphique dans la console des apps qui l'affichent. Les props passent en `strokeWidth`, `strokeLinecap` et `strokeLinejoin`, qui rendent exactement les mêmes attributs. Un test vérifie que le rendu se fait sans aucun avertissement.
  
  Rien à changer dans les apps : la montée suffit.

## 6.24.0

### Minor Changes

- 0e2a8d0: `pwa-env` (check / sync / audit) pour `config/env.manifest.json` — une vérité, `.env.example` et blocs deploy dérivés. `pwa-doctor --fix` réécrit les fichiers figés corrigeables ; nouveau contrôle `wf-permissions` (permissions caller vs réutilisable) et `env-manifest` / `experimental-import`. Registre `experimental-modules.js` + règle CONTRIBUTING « squelette ou ≥2 apps ». Gabarits `ci.yml` / `index.html` retirés (source = squelette).
- 51197a6: `react/query-client` — fabrique TanStack Query aux defaults PWA (`refetchOnWindowFocus: false`, `retry: 1`, `staleTime` 30 s). Promu de miss-supaboss, miss-supatool, miss-devises et mister-miss-koh. Pair optionnelle `@tanstack/react-query` ; hors du baril `react` (comme l'observabilité). Pas de provider imposé.
- 5a2ea01: `testing/query` — `wrapWithQueryClient` / `clearQueryClient` pour les tests des apps (Provider + reset du singleton). Promu des wrappings déjà écrits chez miss-supaboss, miss-devises, miss-supatool et mister-miss-koh.

## 6.23.0

### Minor Changes

- af3f81e: `AppShell` accepte `navCurrentPath` et le transmet au `currentPath` de sa barre basse. `BottomNav` exige ce chemin dès que le routeur a un `basename` : sans lui, il lit `location.pathname`, qui vaut `/miss-devises/` une fois déployé quand ses entrées valent `/`, et aucun onglet n'est actif. La coquille ne le transmettait pas et n'avait aucune prop pour le recevoir.
  
  Le défaut ne se voyait qu'en ligne, jamais en développement ni en e2e, servis sous `/`. Relevé le 03/10/2026 sur https://mister-guiiug.github.io/miss-devises/ : aucun des cinq onglets ne portait `aria-current`. Le squelette `pwa-starter-kit` monte la coquille de la même façon, donc toute app née du générateur en hérite.
  
  À faire dans les apps qui passent `navItems` à `AppShell` sous `<BrowserRouter basename>` (le squelette et miss-devises) : `navCurrentPath={pathname}`, avec `pathname` de `useLocation()`. Une app qui monte `BottomNav` elle-même passe déjà `currentPath`.

## 6.22.1

### Patch Changes

- 80c0f81: L'invite d'installation range son état sous une clé PAR APPLICATION, `dwc_pwa_install:/<dépôt>/` (nouvel export `installStateKey(scope?)` de `./install`). Elle utilisait jusqu'ici `dwc_pwa_install`, une clé commune aux vingt sites de la famille : ils partagent l'origine `mister-guiiug.github.io`, donc un seul `localStorage`.
  
  Installer une app y écrivait « fait » pour toutes, et plus aucune autre ne proposait l'installation (signalé sur Android le 03/10/2026). Le reste suivait : afficher l'invite dans une app taisait les autres pendant trente jours, et les trois invites prévues valaient pour toute la famille. C'est le défaut déjà payé par le consentement (4.17.1) et par le report de mise à jour.
  
  L'ancienne clé n'est pas reprise, car son contenu peut être l'état d'une autre app : chaque app repart d'une cadence neuve. Rien à changer dans les apps, la montée suffit. Une app qui passe son propre `storageKey` garde sa clé.
- 2055c29: Sur un téléphone, les trois liens d'`AppFooter` (« Code source », « M'offrir un café », « Signaler un problème ») tiennent sur une rangée. En 13 px avec 12 px d'écart, il leur fallait 374 px, et une colonne de téléphone en offre 343 sur un écran de 375 px : le signalement passait seul à la ligne.
  
  Sous 30rem, le pied de page est resserré (texte de 12 px, écarts de 8 et 4 px). Quand le signalement le ferme, il se replie dans la rangée plutôt que de la quitter (`flex: 1 1 0%`, `max-width: max-content`). Le retour à la ligne reste permis : rien ne déborde, et `children`, `links`, `version` et `after` se rangent comme avant.
  
  Deux applications retouchaient ce pied de page localement et peuvent retirer leur règle à la montée : mister-miss-koh (sous 30rem) et miss-devises (sous 28rem).

## 6.22.0

### Minor Changes

- b606688: Miss Devises entre au catalogue : convertisseur de devises visuel (billets et pièces dessinés, conversion dans les deux sens, historique des taux, carnet annoté), `alpha`, `outils`, `local`, port de développement 5213. Sa palette (l'or des pièces, `#a16207`) rejoint `themes.js`, ses langues et fonctions `apps-seo.js`, et son relevé d'adoption `showroom/adoption.js`. Le showroom compte désormais six apps sans serveur.
- ba7cd3e: Les pairs optionnelles sortent de `peerDependencies`. GitHub Packages ne sert pas `peerDependenciesMeta` : le tarball le porte, les métadonnées du registre non (demande d'évolution chez GitHub depuis 2023). npm tenait donc les 23 pairs « optionnelles » pour obligatoires et les installait dans chaque app. Mesuré sur mister-miss-koh : 125 entrées de verrou et 228 Mo de `node_modules` en trop, dont Firebase et `@grpc/grpc-js`, dont les deux avis du 30/09 remontaient dans tout le parc.
  
  - `peerDependencies` ne garde que les 11 pairs obligatoires, dont `web-vitals`, devenue obligatoire : le repli de `initWebVitals` est un import littéral, que Vite résout au build dans toute app qui embarque l'observabilité.
  - Les 22 autres passent dans `optionalPeers`, plage inchangée, un champ que npm ignore et que `scripts/plafonds.mjs` et `migrate-consumers.mjs --peers` relisent. `peerDependenciesMeta` disparaît.
  - Le README liste ces pairs, leur plage et les modules qui les attendent ; un test garde la table alignée sur `optionalPeers`.
  
  **Avant de monter**, une app déclare ce que ses modules utilisent. Relevé du 01/10/2026 par le parseur de TypeScript, imports internes suivis : six apps sont concernées (`sharp`, commitlint, `uqr`, `@playwright/test`, `@axe-core/playwright`, `playwright`), chacune par sa PR. **Après la montée**, re-résoudre le verrou (`npx -y npm@11.19.1 install --package-lock-only --ignore-scripts`) pour en retirer les pairs qui n'y sont plus attendues.

### Patch Changes

- 6bfcca0: `supabase/setup-cli` passe en v3.0.1, épinglée au même SHA dans l'action `supabase-migrate` et dans `pwa-supabase-test.yml`. L'action était en v1.7.1, et le réutilisable suivait le tag mobile `@v1`. La v1 tournait sur Node 20, que GitHub déclare obsolète. La v3 installe le CLI depuis npm (le paquet `supabase`, binaires `@supabase/cli-*`) avec le Node et le npm du runner : la version, même `latest`, ne se résout plus par l'API GitHub. Les images de `supabase start` viennent toujours de public.ecr.aws : comme la v1 depuis la v1.7.2, la v3.0.1 laisse le CLI choisir son registre au lieu d'imposer GHCR, qui bride.
  
  Le CLI reste en 2.119.0. Renovate le suit désormais sur npm, la source même de l'installation : annotation `datasource=npm depName=supabase`, et un `extractVersionTemplate` qui accepte les versions sans « v ». L'ancien, `^v…`, aurait écarté toutes les versions npm sans un message. `test/supabase-cli-epingle.test.mjs` garde ces deux points, et le même SHA dans les deux appels.
  
  Rien à faire dans les applications. `npm` tourne dans le dépôt appelant et lit donc son `.npmrc`, qui dans tout le parc ne vise que le scope `@mister-guiiug`.
- cd8d007: `Stat` rend un `<dl>` valide. Un `<div data-dwc="stat-head">` enveloppait le seul `<dt>`, suivi de `<dd>` libres : axe le relevait sur tout écran à chiffre-clé (règle « definition-list », contrôle « structured-dlitems », impact sérieux). Relevé sur miss-devises le 01/10/2026 ; mister-miss-koh, mister-settle, mister-quota et miss-supatool rendaient la même structure.
  
  L'icône passe DANS le `<dt>` (`stat-label`), qui reprend la mise en ligne libellé / icône. Le sélecteur `[data-dwc="stat-head"]` disparaît : aucune application du parc ne le ciblait.

## 6.21.3

### Patch Changes

- 24eaff1: Le CLI Supabase est épinglé à 2.119.0, au lieu de `latest`, dans l'action `supabase-migrate` et les réutilisables `pwa-supabase-migrate.yml` et `pwa-supabase-test.yml`.
  
  `latest` fait résoudre la version par `supabase/setup-cli`, qui interroge l'API GitHub sans jeton. Le 30/09/2026, sous la charge d'une campagne sur le parc, la limite de débit a fait échouer le job `migrate` de miss-carbook (« Failed to resolve latest Supabase CLI release: rate limit exceeded ») : aucune migration appliquée, et le déploiement sauté. Une version fixe se télécharge directement, sans l'API, et rend les migrations reproductibles. La pile jetable de `pwa-supabase-test` éprouve désormais les migrations avec le CLI même qui les appliquera.
  
  2.119.0 est la dernière version stable : les runs verts du parc l'utilisent depuis le 30/09 au soir, dont le pgTAP de miss-carbook (26 migrations sur une base neuve). Renovate la tiendra à jour : un `customManagers` de `renovate.json` lit l'annotation `# renovate:` qui précède chaque `default:`. `test/supabase-cli-epingle.test.mjs` vérifie que les trois valeurs restent égales, complètes, et lues par Renovate.
  
  Rien à faire dans les apps : celles qui ne passent pas `cli-version` reçoivent l'épingle avec `@v6`. Celles qui l'écrivent gardent leur valeur ; mister-molkky épingle déjà 2.118.0 de lui-même.

## 6.21.2

### Patch Changes

- 49a77d2: `ConsentSection` n'est plus un second repère « Mesure d'audience » à côté du bandeau : la section porte `role="group"`.
  
  Nommée par son titre, la `<section>` était une `region`, un repère du même nom que le bandeau. Les deux sont à l'écran ensemble à la première visite, et juste après « Modifier mon choix », c'est-à-dire dans le parcours que la section déclenche elle-même. axe-core le relevait (`landmark-unique`, mesuré le 01/10/2026 dans ces deux états, aucune violation après la correction). La liste des repères d'un lecteur d'écran montrait deux « Mesure d'audience » sans dire lequel pose la question.
  
  Le groupe garde le nom : le lecteur d'écran l'annonce quand le focus entre sur le bouton, et il dit de quoi « Retirer mon consentement » parle. Rien ne change pour les apps : la section reste un `<section>` (`closest('section')`), avec le même titre et les mêmes `data-dwc`. Aucun test du parc ne la cherchait comme région (relevé sur les dix-neuf apps qui la montent) ; miss-dice et mister-qowa trouvent le BANDEAU par `getByRole('region', { name })`, qui n'a plus d'homonyme.

## 6.21.1

### Patch Changes

- f57634c: Retirer son consentement efface aussi l'identifiant de visite de PostHog : `OPTIONS_VIE_PRIVEE` pose `opt_out_persistence_by_default: true`.
  
  Mesuré le 01/10/2026 sur posthog-js 1.435.5, la version que verrouillent les apps. Sans l'option, le retrait (`opt_out_capturing`) coupait la collecte mais laissait `ph_<clé>_posthog` dans le `localStorage`, et un accord redonné lors d'une visite suivante reprenait le MÊME identifiant : la continuité survivait au retrait. Avec elle, le retrait efface ces entrées, rien n'est réécrit tant que le refus tient, et un nouvel accord crée un identifiant neuf. Il ne reste que la mémoire du refus par PostHog (`__ph_opt_in_out_<clé>`, un 0) et un booléen de `sessionStorage` qui part avec l'onglet.
  
  Rien ne change avant l'accord (la bibliothèque n'est pas chargée) ni pour qui a accepté. Limite connue : un accord redonné dans la même page retrouve l'identifiant gardé en mémoire. `reset()` l'éviterait, mais il remet aussi à zéro le consentement de PostHog et rouvrirait la collecte.
- e597058: `PrivacyNotice` ne dit plus que PostHog dépose un cookie : depuis la 6.2.0 (#324), la persistance est `localStorage` seul, et le panneau annonçait encore « cookie et stockage local » dans les sept langues.
  
  « Ce qui est déposé sur votre appareil » dit maintenant ce qui est gardé et où : si l'on accepte, un identifiant de visite dans le stockage du navigateur ; dans tous les cas, le choix. Le texte ne dit pas non plus « aucun cookie » : un identifiant en stockage local est un traceur au même titre (CNIL), et le présenter comme une absence de cookie rassurerait à tort. Un test lie désormais ce texte à `OPTIONS_VIE_PRIVEE.persistence`, dans les sept langues : le mot « cookie » n'y figure que si la persistance réglée en pose un.
- 6ee1d1c: Le survol des boutons ne repeint plus : le contraste au survol est celui du repos.
  
  `Button` et « Mettre à jour » (`update-banner-update`) signalaient le survol par `filter: brightness(1.08)`, qui éclaircit le fond ET l'encre. Sous une encre claire, le fond se rapproche d'elle. Mesuré sur les 38 palettes de `themes.js` : le contraste baissait au survol dans 20 palettes en `primary` comme en `danger`, et passait sous 4,5:1 dans onze cas qui le tenaient au repos (huit en `danger`, deux en `outline`, mister-molkky clair en `primary` : 4,99 → 4,39). Aucun sens de variation n'est sûr pour toutes les paires : foncer aide sous le blanc et nuit sous une encre sombre.
  
  - **Tous les boutons** se relèvent d'un pixel au survol, comme la carte d'application (huit apps avaient écrit ce relèvement).
  - **Les deux aplats** (`primary`, `danger`) et « Mettre à jour » gagnent un halo de leur propre teinte, celui que mister-miss-koh posait déjà sur ses boutons.
  - **Sous `@media (hover: hover)` seulement** : sur un écran tactile, `:hover` restait collé après le tap (relevé par mister-miss-koh).
  - **Contraste forcé** : la paire système `Highlight` / `HighlightText` reste le signal du survol, sous la même condition.
  
  Deux garde-fous dans `test/components-css.test.mjs` : aucun survol de bouton ne touche au fond, à l'encre, au filtre ni à l'opacité, et aucun survol du fichier ne passe par un filtre.

## 6.21.0

### Minor Changes

- e273f21: Le bandeau de mise à jour : les gestes font bloc, et le principal se voit.
  
  Relevé du 30/09/2026 sur mister-miss-koh, en 393 px : le titre et « Mettre à jour » remplissaient la ligne, et « Plus tard (4 h) » tombait seul sur la suivante, à gauche. Les deux boutons portaient le même habillage neutre. Neuf applications du parc avaient réécrit ces règles chez elles : huit peignaient « Mettre à jour » de leur couleur principale (miss-badminton, miss-contraction, miss-dice, miss-genius, mister-footcoach, mister-miss-koh, mister-molkky, mister-puzzle), quatre passaient le titre sur sa propre ligne, trois marquaient l'attente.
  
  - **Les boutons sont groupés** dans `[data-dwc="update-banner-actions"]`, sur le modèle de `consent-actions` : à côté du titre quand la place le permet, dessous sinon, alignés à droite. Ils s'empilent plutôt que de déborder sur un très petit écran. L'ordre et le sélecteur de chaque bouton ne changent pas ; aucune application du parc ne visait les boutons comme enfants directs du bandeau (relevé sur les vingt et une).
  - **« Mettre à jour » porte la couleur principale** (`--dwc-primary`, `--dwc-primary-contrast`, la paire de la variante `primary` de `Button`), en demi-gras, avec un survol. Le titre passe en demi-gras.
  - **L'attente se voit** : `aria-busy` rend le bouton à 80 % et le curseur d'attente.
  - **Contraste forcé et impression** : le survol devient `Highlight`, l'attente `GrayText` ; à l'impression, le libellé passe à l'encre système. La bordure prend la teinte du fond, jamais `transparent`.
  - **À la montée, une app qui habille elle-même le bandeau SANS importer `components.css` ni `components/install-prompt.css`** reçoit un `<div>` de plus, sans règle : ses boutons n'y sont plus des éléments flexibles du bandeau. Elle doit donner au conteneur sa disposition (`display: flex`, `gap`, `flex-wrap`). Relevé sur les vingt et une : miss-contraction et miss-dice, migrées avec cette version.

## 6.20.1

### Patch Changes

- 8de9b2f: `pwa-doctor` : une page n'est plus « datée du futur » parce qu'elle est datée du jour à Paris.
  
  La règle `seo-content-date` comparait `date:` et `updated:` à la date UTC. Entre 0 h et 2 h à Paris (1 h l'hiver), la date UTC vaut encore la veille : une page datée du jour sortait en dette, et la CI des dépôts en `doctor-strict` rougissait — relevé le 30/09/2026 sur miss-carbook #123, poussée vers 0 h 30. Une date n'est désormais future que si aucun fuseau ne l'a encore atteinte (UTC+14, `dernierJourCommence`), sans données de fuseaux d'ICU. L'instant du contrôle s'injecte par `diagnose(dir, { maintenant })`.

## 6.20.0

### Minor Changes

- d81bbbd: Revenir sur son choix de mesure d'audience (RGPD, art. 7.3) : `ConsentSection`, et ce que le retrait exigeait d'`analytics`.
  
  Relevé du 29/09/2026 : dix-huit applications mesurent avec PostHog après consentement, et aucune ne permet de revenir sur son choix — `ConsentSettings` et `PrivacyNotice` n'étaient montés nulle part. Il ne restait que l'expiration à treize mois ou l'effacement des données du site.
  
  - **`ConsentSection`** (nouveau sous-chemin `react/consent-section`), à poser dans l'écran de réglages ou « À propos » : un titre, ce qui est mesuré (PostHog, serveurs de l'Union européenne, jamais ce qu'on saisit), l'état dans les trois cas, et un geste. Accepté : « Retirer mon consentement » refuse sur place, en un clic, sans reposer la question. Refusé : « Modifier mon choix » rouvre la question au bandeau. Pas encore répondu : aucun bouton. L'accord ne se donne qu'au bandeau. Un seul bouton dont le libellé change, pour que le focus reste où il est ; l'état est en `role="status"`. Rien sans identifiant de mesure. `headingLevel`, `title`, `description`, `titleClassName`, `actionClassName` ; `onReopen` pour des réglages ouverts par-dessus l'écran (tiroir modal, surimpression), à fermer quand la question est rouverte — sans quoi le bandeau resterait dessous. Libellés en sept langues (groupe `consent` : `sectionText`, `sectionGranted`, `sectionDenied`, `sectionPending`, `withdraw`). Le bouton prend la cible tactile et l'aspect des boutons du bandeau (`consent-banner.css`, `base.css`).
  - **`testing/posthog`** (nouveau sous-chemin) : `fauxPosthog` et `CLE_DE_TEST`, le double de `posthog-js` pour les tests d'app — il enregistre au lieu d'envoyer, et se souvient d'un retrait comme la vraie. Dix-huit apps vont éprouver leur écran de réglages : un seul double plutôt que dix-huit copies.
  - **Le bandeau rappelé vient à l'utilisateur.** Monté en fin de flux, il revenait hors de la vue sur un long écran de réglages, et le focus retombait sur `<body>`. Rouvert par `reset` (« Modifier mon choix »), il prend désormais le focus — ce qui le fait défiler à l'écran — sur sa région, jamais sur « Accepter ». Au premier affichage, il ne le prend pas. `useConsentChoice` expose `recalled`.
  - **Un accord redonné après un retrait est honoré.** posthog-js inscrit `opt_out_capturing` dans `localStorage` et le relit à `init` : retirer son accord puis le redonner lors d'une autre visite rechargeait une bibliothèque qui se croyait refusée, et plus rien ne partait. Au chargement, la bibliothèque est réalignée sur le choix du socle ; un refus donné pendant l'import lui est aussi transmis.
  - **Un accord rejoué n'est plus compté comme un nouvel accord.** `setAnalyticsConsent` appelait `opt_in_capturing` — qui envoie un `$opt_in` — à chaque rejeu, donc à chaque montage d'une instance du hook : chaque ouverture d'un écran portant la section l'aurait compté. Il ne l'appelle plus que si la bibliothèque se dit retirée. Et deux accords simultanés (bandeau et section montés ensemble) ne chargent plus la bibliothèque qu'une fois.

## 6.19.1

### Patch Changes

- 60d42e8: Les langues et les fonctions relevées pour le référencement quittent les fiches du catalogue pour `apps-seo.js`, lu au build seulement.
  
  `apps-catalog.js` est importé à l'exécution (`FamilyApps`, `sponsor`) : tout ce qu'il porte part dans le bundle de chaque app. Posées dans ses fiches par la 6.19.0, ces listes l'ont fait passer de 9,96 à 13,95 kB gzip — relevé sur miss-supaboss, dont le chemin critique est monté de 199,9 à 203,4 kB et a dépassé son budget. Le module retombe à 11,04 kB ; `pwaSeoPlugin` lit les mêmes données dans `apps-seo.js` (`appSeo(id)`), et le `WebApplication` produit est inchangé.
  
  Les fiches de `FAMILY_APPS` ne portent plus `languages` ni `features` (ajoutés en 6.19.0, lus nulle part ailleurs). Un test garde qu'aucun module publié d'exécution n'importe `apps-seo.js`.

## 6.19.0

### Minor Changes

- 2c4d533: Référencement (SEO, GEO, AEO) : ce qu'a relevé l'audit du 29/09/2026, corrigé dans le socle.
  
  - **Pages de contenu.** L'en-tête accepte `date`, `updated`, `answer` (la réponse directe, 40 à 70 mots, guillemets englobants retirés) et `translation`. Sous le titre : la signature « Publié le … · Mis à jour le … · par mister-guiiug » (le nom mène à la page À propos du hub), puis le bloc « En bref. ». L'`Article` porte `datePublished`, `dateModified` (`updated`, sinon `date`), `abstract`, `citation` (les liens de la section `## Sources`, rendue à part), et désigne l'éditeur, l'app et le site par leurs `@id`. Open Graph : `og:locale` en `fr_FR` / `en_US` (plus « fr »), `article:published_time`, `article:modified_time`, un `og:image:alt` qui décrit la page. Avant le pied de page, « Dans la même catégorie » : les apps sœurs du catalogue. Une date invalide, une traduction orpheline ou en double font échouer le build en nommant le fichier.
  - **Pages anglaises.** `content/pages/en/<slug>.md` sort en `<base>/en/<slug>.html`, en anglais de bout en bout (`lang`, `inLanguage`, libellés, FAQ sous `## Frequently asked questions`). Une page et sa traduction portent des `hreflang` `fr`, `en` et `x-default` réciproques, et un lien visible vers l'autre langue. Le plan de site et le contenu servi les listent.
  - **Accueil servi.** `content/accueil.md` (Markdown court, sans `#`) est rendu après le titre et la description ; s'y ajoutent « Dans la même catégorie » et « Code source sur GitHub ». Les balises texte manquantes de l'accueil sont posées (`og:site_name`, `og:locale`, `og:title`, `og:description`, `og:url`, `og:type`, `twitter:*`), sans jamais remplacer une valeur écrite à la main — sauf `og:locale`, normalisé. `siteName` nomme désormais `og:site_name` d'une app hors catalogue.
  - **Un seul graphe d'entités.** Le catalogue exporte `PUBLISHER` (`#org`), `SITE_ID` (`#site`) et `INDEXNOW_KEY`, et chaque app y gagne `languages` et `features`, relevés dans son code. Le `WebApplication` a un `@id` (`<app>#app`), désigne l'éditeur par `author` et `publisher`, le site par `isPartOf`, ne cite plus que le dépôt en `sameAs`, et porte `inLanguage` (les langues de l'interface), `featureList` et `screenshot` (les captures du manifeste construit). Toujours aucune note.
  - **`lastmod` réel.** Le plugin calcule une empreinte par URL, publie `seo-state.json`, reprend le `lastmod` d'une URL inchangée (`PWA_SEO_PREVIOUS_STATE`) — une date éditoriale prime — et écrit la liste des URL changées hors du site (`PWA_SEO_CHANGED_FILE`). Le plan de site ne liste plus que ce qui a été écrit.
  - **`pwa-deploy.yml`.** Récupère l'état SEO publié avant le build ; un nouveau job `indexnow` (entrée `indexnow`, vraie par défaut) signale après le déploiement les seules URL nouvelles ou modifiées, une fois la clé et chaque URL servies en 200, en un envoi, jamais bloquant. Le `404.html` recopié reçoit `noindex`.
  - **Routes publiques en 200.** `routes` accepte `{ path, title, description }` ; chaque route devient `<path>.html`, copie de l'accueil avec ses textes, sa canonique sans extension et son Open Graph. Un chemin réservé, invalide ou en collision est refusé au build.
  - **Et aussi.** `spaFallbackPlugin` marque `404.html` `noindex` (canonique retirée) ; `robots` passe à `false` par défaut (un `robots.txt` de sous-chemin n'a aucun effet) ; le gabarit `index.html` porte un titre de 50 caractères au moins et ses balises Open Graph et Twitter ; le showroom est hors index ; `probe-sites --seo` sonde ce qu'un moteur lit.
  - **Docteur.** Nouvelles règles `seo-content-date`, `seo-content-answer` (dettes), `seo-faq-visible`, `seo-hreflang` (défauts), `seo-entity`, `seo-runtime-title` (infos) ; `seo-content-pages` compte désormais les mêmes fichiers que le build, dans le dossier de l'option `contentPages`.
  - **Un robot reçoit la langue par défaut.** Le test en direct de la Search Console rendait `miss-contraction` en anglais : Google se présente en `en-US`. `createI18n` sert `fallbackLocale` à un robot connu (une préférence stockée garde la priorité), et le nouveau sous-chemin `crawler` exporte `isCrawlerUserAgent` pour les i18n maison.
  - **Sentry sans données dans les URL.** `initSentry` retire la requête et le fragment des URL de ses fils d'Ariane (`fetch`, `xhr`, `navigation`, `ui`) — mister-cim10 envoyait le texte d'un compte rendu médical à l'OMS dans la chaîne de requête. Un `beforeBreadcrumb` de l'app passe avant, et son résultat est nettoyé ; `scrubBreadcrumb` est exporté.
  - **Manifeste.** `pwaBaseOptions` reprend la description du catalogue quand l'app n'en passe pas (mister-settle publiait un manifeste sans description).

## 6.18.0

### Minor Changes

- eff9f90: Coquille et chrome famille : `AppShell`, `FamilyAbout`, `ChromePrefs`, jeton `--dwc-header-row-height`, et `pwa-doctor` qui reconnaît `FamilyAbout` / signale un lien d'évitement manquant.

### Patch Changes

- d8e478d: Le contrôle des signatures d'assistant passe par `estPointDEntree`, comme les autres scripts : derrière un lien, il se taisait. Le dictionnaire portugais est de l'UTF-8 de bout en bout — un octet latin-1 dans « conteúdo » empêchait Rolldown de construire une application.
- 39ea624: Workflow réutilisable qui refuse les signatures d'assistant dans les commits et les fichiers d'une pull request. L'étiquette mobile n'avance qu'avec une version, et c'est elle que les applications consomment.

## 6.17.0

### Minor Changes

- 292041f: `pwaSeoPlugin` sert des **pages de contenu** et une **image de partage**, sans
  réglage.
  
  - Chaque `content/pages/<slug>.md` de l'app devient au build un fichier HTML
    statique `<base>/<slug>.html` : lu tel quel par tout robot, ajouté au plan de
    site, listé dans le contenu servi de l'accueil. Le gabarit porte l'en-tête de
    l'app, le fil d'Ariane, un encadré « Ouvrir <App> », une CSP stricte et les
    données structurées `Article`, `BreadcrumbList` et `FAQPage` (tiré de la
    section « Questions fréquentes »). L'extension `.html` fait passer la page à
    travers le repli du service worker (`NAVIGATE_FALLBACK_DENY_FILES`).
  - Si le dossier public porte `og-image.jpg` (ou `.png`), le plugin pose
    `og:image` avec ses dimensions et une empreinte de contenu, et passe
    `twitter:card` en `summary_large_image`, sur l'accueil et sur les pages.
  - Nouveau bin `pwa-og-image` : dessine cette image, 1200×630, à partir de ce que
    l'app déclare déjà (catalogue, `<title>`, `theme-color`, icône, capture du
    manifeste).

## 6.16.0

### Minor Changes

- ebe574b: `ical` : des rappels `VALARM`, seulement sur demande. Un événement qui porte `alarms: [{ minutesBefore, description? }]` reçoit un rappel d'affichage par entrée, compté depuis son début, et un événement sans `alarms` n'en porte toujours aucun. Pour les exports dont le rappel est l'objet, comme les échéances de licence de miss-uwh.

## 6.15.1

### Patch Changes

- d969e88: `pwa-doctor` : un composant rangé dans un dossier de réglages compte pour l'écran qui le rend
  
  La règle des liens de la famille lit le chemin entier pour reconnaître les
  Réglages (`setting`, `profil`, `about`…). Mesuré le 24/09/2026 sur mister-doc :
  `features/profile/OtherAppsCard.tsx` — la liste des autres apps, rendue par
  `ProfilePage` — comptait comme un troisième écran à côté de l'accueil et du
  Profil. Désormais, un fichier NOMMÉ comme un écran compte pour lui-même ; un
  fichier qui ne l'est que par son dossier compte pour les écrans qui le rendent,
  et pour lui-même seulement si personne ne le rend.

## 6.15.0

### Minor Changes

- f3a1fed: `pwa-doctor` : l'accueil se reconnaît aussi à sa route, plus seulement à son nom de fichier
  
  **Le défaut, relevé le 24/09/2026.** La règle des liens de la famille — code
  source, soutien et signalement sur l'accueil et les Réglages, nulle part
  ailleurs — ne reconnaissait l'accueil qu'au NOM DE SON FICHIER (`home`,
  `accueil`, `index`, `dashboard`, `start`). Trois apps qui la respectaient à la
  lettre se voyaient reprocher « un écran étranger » : leur accueil s'appelle
  `ConnectionsScreen` (miss-supatool), `PlanningView` (mister-doc) ou
  `ExplorePage` (mister-family-map). Les renommer pour plaire au contrôle aurait
  été le monde à l'envers.
  
  **Désormais**, l'écran qu'un routeur monte sur `/` compte comme accueil, en
  plus du nom de fichier. Trois formes sont lues : `<Route path="/" element={…} />`
  fermée sur elle-même (une route `/` qui a des enfants est une mise en page, et
  c'est son enfant `index` qui est l'accueil), `<Route index element={…} />`, et
  `{ index: true, element: … }` de `createBrowserRouter` — y compris derrière
  `lazy()` et un habillage `page(…)`. Le composant est rapproché du fichier qui
  l'exporte sous ce nom.
  
  Nouvel export `composantsAccueil(texte)` : les composants montés sur l'accueil
  par les routes d'un fichier.

## 6.14.0

### Minor Changes

- aa93506: Pair `@sentry/react` : `^10.75.2 || ^11.0.0` — le socle accepte Sentry 11
  
  **Ce qui pressait.** `@sentry/react` 11.0.0 est sorti le 23/09/2026, et Renovate
  en ouvrira la montée dans les dix-huit dépôts qui le déclarent, au prochain
  créneau de son calendrier. La pair `^10.75.2` ne l'aurait PAS empêchée : npm 11
  ne refuse pas une pair optionnelle hors plage, il écrit `ERESOLVE overriding
  peer dependency` et installe quand même (essayé sur miss-dice, sortie 0). Les
  PR seraient donc passées au vert, avec un socle qui ne disait nulle part
  supporter la version qu'on lui donnait. La plage le dit désormais.
  
  **Ce qui a été vérifié, et pas supposé.** Le socle n'appelle que cinq
  fonctions de Sentry (`react/observability.js`) : `init({ dsn, release,
  environment, tracesSampleRate })`, `captureException(error, { extra })`,
  `getClient`, `flush`, `close`. Compilées en `--strict` contre les types de
  11.0.0, elles passent toutes. Les ruptures annoncées de la 11 pour
  `@sentry/react` — fin de React 16, opérations `ui.*` pour les cycles de vie,
  attribut `url.path.params` retiré — et pour `@sentry/browser` — fin de Safari 14
  — ne touchent rien de cette surface.
  
  **Pourquoi garder la 10.** Rien n'oblige un dépôt à monter le même jour ; la
  plage double évite d'imposer l'ordre des PR.

## 6.13.0

### Minor Changes

- 4f5e7ef: `vite-pwa` : les fichiers échappent au repli de navigation du service worker
  
  **Le défaut, relevé le 24/09/2026 sur tout le parc.** Le `navigateFallback`
  répond `index.html` à TOUTE navigation dans la portée du worker. Un visiteur qui
  avait déjà ouvert une app et tapait `…/sitemap.xml` retombait donc sur son
  accueil. Même chose pour `llms.txt` ou `version.json` ouverts dans un onglet.
  Googlebot n'installe pas de worker et lisait bien le XML : le moteur n'était
  pas touché, le propriétaire si.
  
  - **Nouvelle constante `NAVIGATE_FALLBACK_DENY_FILES`** : un chemin dont le
    dernier segment porte une extension, avant toute requête. La requête est
    exclue du test, car Workbox éprouve la liste sur `pathname + search` :
    `/app/?next=/a.b` reste une page de l'app. `index.html` et `404.html`
    restent servis hors ligne, puisqu'ils sont précachés.
  - **`pwaWorkbox` (donc `pwaBaseOptions`) la pose d'office.** Une
    `navigateFallbackDenylist` passée dans `workbox` **s'ajoute** à la règle au
    lieu de la remplacer : cinq apps déclaraient la leur.
  - **Une app qui écrit son `VitePWA()` elle-même** (17 sur 20) importe la
    constante et la place en tête de sa liste : voir `docs/CONFIGS.md`.

## 6.12.0

### Minor Changes

- 51b087a: `pwa-vice.yml` : l'audit de sécurité VICE, en second avis non bloquant
  
  Un nouveau réutilisable, **à la demande** : une app l'appelle depuis un
  `.github/workflows/vice.yml` (exemple en tête du fichier), avec `contents: read`
  et `security-events: write`.
  
  [VICE](https://github.com/Webba-Creative-Technologies/vice) relit le code du
  dépôt : secrets écrits en dur et fichiers `.env`, `npm audit`, politiques RLS
  des migrations Supabase (une table sans `enable row level security`, une
  fonction `security definer`, un `grant` trop large), motifs dangereux (XSS,
  `eval`, injection SQL), droits et références des workflows. pgTAP
  (`pwa-supabase-test.yml`) éprouve ce qu'une politique FAIT ; VICE relit ce que
  les migrations OUBLIENT.
  
  **Ce que l'action fait par défaut, et que le réutilisable éteint** : elle commite
  un badge sur la branche par défaut (le ruleset « Protect main » le refuserait),
  commente chaque PR, et fait échouer la CI sous un score de 70. Restent le
  résumé du job — score, puis constats du plus grave au moins grave — et l'onglet
  Security, où chaque constat se trie ou se rejette avec sa raison.
  
  **Épinglé par SHA sur la 3.4.1**, une version en arrière : la 3.5.0 est sortie un
  quart d'heure avant l'écriture de ce workflow, et rien de moins de 24 h n'entre
  dans le parc. Relu avant de l'épingler : quatre dépendances installées en
  `--ignore-scripts`, et un audit local qui n'appelle aucun service de l'éditeur.
  Le scan DISTANT de VICE n'est pas appelé : sur `github.io`, ses sondes viseraient
  l'infrastructure de GitHub.
  
  Le socle s'audite lui-même avec ce réutilisable (job `vice` de `security.yml`),
  ce qui l'éprouve avant le premier appelant.

### Patch Changes

- b87d49e: Node 26.10.0 dans toute la CI, comme le `.nvmrc`
  
  **Le `.nvmrc` du socle était passé à 26.10.0 le 22/09/2026 — la CI, non.** Le
  conseil `nvmrc` du docteur avait suivi, puisqu'un test l'y amarre ; pas les
  dix-huit épingles qui décident de ce que la CI installe : l'action `setup-pwa`,
  les cinq réutilisables (`pwa-ci`, `pwa-deploy`, `pwa-lighthouse`,
  `pwa-worker-deploy`, `npm-publish`), les workflows propres à ce dépôt et le
  gabarit. Le parc développait en 26.10.0 et s'éprouvait en 26.9.0, sans que rien
  ne le dise. Les apps héritent du défaut sans rien écrire : aucune ne passe
  `node-version`.
  
  **npm ne change pas** : 26.10.0 embarque le même 11.19.1 que 26.9.0 (relu sur
  l'index de nodejs.org). Aucun lockfile n'a donc à bouger, et « Lockfile in
  sync » juge avec le même npm qu'avant.
  
  **Un test amarre désormais chaque épingle au `.nvmrc`** (`node-epingle.test.mjs`) :
  toute version complète du majeur épinglé, dans un workflow, une action ou le
  gabarit, doit valoir le `.nvmrc` — les deux montent ensemble, ou la CI rougit.
  Un second test vérifie que `setup-pwa` et les cinq réutilisables portent bien
  l'épingle, pour que le premier ne puisse pas passer à vide. Seul le plancher
  `'22'` de la matrice y échappe : il éprouve la promesse `engines: >=22`, pas
  l'épingle.

## 6.11.0

### Minor Changes

- 0642a83: `pwaSeoPlugin` : un contenu SERVI dans le point de montage, pour les robots qui n'exécutent pas le JavaScript
  
  **Relevé du 23/09/2026 : les vingt apps du parc servaient un corps vide** — un
  `<div id="app"></div>` que React remplit ensuite. Un robot qui n'exécute pas le
  JavaScript (premier passage de Bing, robots des moteurs d'IA, aperçus de liens,
  premier passage de Google) n'y lisait RIEN. Pré-rendre l'écran d'accueil
  n'aurait pas suffi : pour `miss-uwh` et `mister-doc`, il ne montre qu'un
  formulaire de connexion.
  
  - **Au build**, le premier `<div id="…"></div>` VIDE du `<body>` (`app`, `root`,
    `react-root` dans le parc) reçoit le `<title>` de la page en `<h1>`, sa
    `meta description` et un lien vers l'accueil du parc — rien d'inventé.
  - **React le remplace au premier rendu** : `createRoot().render()` vide le
    conteneur, et les vingt apps montent ainsi. Le visiteur voit le nom de l'app
    pendant le chargement plutôt qu'une page blanche.
  - Une petite feuille en ligne le met en page (couleurs héritées du thème, lien
    souligné — WCAG 1.4.1). Toutes les CSP du parc gardent `'unsafe-inline'` en
    `style-src`.
  - Un point de montage qui porte déjà du contenu n'est pas touché ; rien en
    développement ; `servedContent: false` coupe l'injection.
  - Nouveaux exports : `injectServedContent`, `SERVED_CONTENT_STYLE`.
  
  Vérifié sur trois pilotes, un par point de montage (`miss-dice` `#app`,
  `mister-cim10` `#react-root`, `miss-uwh` `#root`) : le bloc est servi, React le
  remplace (plus aucun bloc une fois l'app rendue, aucune erreur console), et
  leurs suites e2e passent — 34, 13 et 6 tests, audits axe compris.

## 6.10.0

### Minor Changes

- 07a7d50: `pwaSeoPlugin` : données structurées `WebApplication`, et `lastmod` au plan de site
  
  **Relevé du 23/09/2026 sur les vingt et un sites servis : un seul portait des
  données structurées** (`mister-puzzle`, écrites à la main), et **aucun plan de
  site ne portait `lastmod`**, seul champ que Google lise vraiment.
  
  - **JSON-LD `WebApplication` injecté dans `<head>`, sans réglage.** Le nom et la
    catégorie viennent du catalogue (`FAMILY_APPS`), la description, l'image et
    la langue de l'`index.html` de l'app. La catégorie éditoriale est traduite
    dans le vocabulaire documenté par Google (`SCHEMA_APPLICATION_CATEGORIES`) ;
    un test exige une correspondance pour chaque catégorie du catalogue. Jamais
    injecté si la page porte déjà un `application/ld+json`. `jsonLd: false` le
    coupe, un objet surcharge des champs. Pas de note ni d'avis : en inventer
    serait une donnée fausse.
  - **Une image qui n'est que l'URL d'accueil n'en est pas une** — c'est le repli
    de `__SEO_LOGO_URL__` sans `logoPath`, que `miss-carbook` servait en
    `og:image`. L'icône du catalogue la remplace.
  - **`lastmod`** au jour du build, sur chaque entrée du plan de site.
  - **`routes`** : des chemins PUBLICS à ajouter au plan de site ; `&` échappé.
  - Nouveaux exports : `webApplicationJsonLd`, `jsonLdScript` (`<` échappé :
    une description ne peut pas fermer le bloc), `SCHEMA_APPLICATION_CATEGORIES`.
  
  `cspPlugin` ignore déjà les `<script type=…>` : rien à hacher, rien à régler.

## 6.9.0

### Minor Changes

- 382ccfd: Actions GitHub : `actions/checkout` et `actions/setup-node` en `@v7`
  
  Dans les workflows réutilisables, l'action composite `setup-pwa` et le gabarit
  `templates/github-workflows/ci.yml` — qui était encore en `@v4`, si bien que
  chaque application née du gabarit démarrait deux majeures en retard. Les
  applications qui appellent ces workflows par l'étiquette mobile `@v6` passent
  en v7 à cette publication, sans rien toucher de leur côté.
  
  Deux ruptures annoncées entre la v5 et la v7, vérifiées **sur pièces** avant la
  montée :
  
  - **`checkout` v6 conserve les identifiants dans un fichier séparé.** `git push`
    après `checkout` doit continuer de marcher ; c'est ce que fait `publish.yml`
    pour poser son tag. Prouvé en réel : `parc-dashboard` tourne en `checkout@v7`
    depuis le 16/09/2026 et ses commits de relevé nocturne arrivent bien sur
    `main`.
  - **`setup-node` v7 ne pose plus de faux `NODE_AUTH_TOKEN`.** Avec
    `registry-url`, la v5 en exportait un pour que npm ne bute pas sur le
    `${NODE_AUTH_TOKEN}` du `.npmrc`. Or `setup-pwa` ne donne le vrai qu'à
    `npm ci` : `lint`, `test` et `build` tournaient grâce au faux. Depuis npm 7,
    une variable indéfinie dans un `.npmrc` est laissée telle quelle sans
    erreur — et seules les requêtes vers GitHub Packages exigent le vrai jeton,
    que `npm ci` reçoit. Prouvé en réel : le déploiement de `mister-molkky` tourne
    en `setup-node@v7` avec `registry-url` et un `npm run build` sans jeton, et
    il est vert.
  
  `checkout` v7 refuse aussi d'extraire la PR d'un fork sous
  `pull_request_target` ou `workflow_run` : aucun workflow du socle n'utilise ces
  déclencheurs.

## 6.8.0

### Minor Changes

- fc32125: `pwa-doctor` : un morceau hors précache ne doit pas porter d'empreinte
  
  Nouvelle règle **`chunk-hors-precache`** (famille « build », niveau **défaut**),
  qui lit les artefacts de `dist/` et non la configuration.
  
  **Le défaut qu'elle attrape a rendu Sentry muet sur dix-neuf dépôts sans que
  personne le voie.** Signalé en production sur `mister-qowa` le 22/09/2026 :
  « Échec du chargement pour le module dont la source est
  `.../assets/sentry-EYLFX1f0.js` », HTTP 404.
  
  Le mécanisme, mesuré sur le site en ligne — 42 entrées `assets/` précachées, 32
  morceaux référencés par l'entrée, **un seul écart** :
  
  1. le service worker sert la coquille **précachée** jusqu'à ce que l'utilisateur
     accepte la mise à jour ;
  2. cette coquille demande l'**ancienne** empreinte du morceau non précaché ;
  3. le déploiement suivant a remplacé `assets/` — le fichier n'existe plus.
  
  Tout ce qui est précaché survit ; c'est précisément ce qui en est exclu qui casse.
  Or l'exclusion est JUSTE : 158 kB gzip de SDK que personne ne doit télécharger
  sans DSN. Ce n'est pas l'exclusion qu'il faut défaire, c'est l'empreinte.
  
  **Et ça ne se voit pas.** `initSentry` enveloppe son import dans un `try/catch` :
  l'application ne casse pas, elle cesse de rapporter ses erreurs sans le dire. Un
  rapporteur éteint par le déploiement qui vient de l'installer.
  
  ## Le remède, côté app
  
  ```js
  chunkFileNames: chunk =>
    chunk.name === 'sentry' ? 'assets/sentry.js' : 'assets/[name]-[hash].js',
  ```
  
  et les **deux** motifs qui visaient le nom mis d'accord — le filtre de
  `modulePreload.resolveDependencies` et le `globIgnores` de Workbox — sans quoi
  les 158 kB rentrent, respectivement, dans le `modulepreload` de l'entrée et dans
  le précache. En silence, les deux.
  
  Rien n'est perdu au cache : GitHub Pages répond `Cache-Control: max-age=600` sur
  **tous** les fichiers, empreinte ou pas.
  
  ## Ce que la règle ne fait pas
  
  **Sans service worker, elle se tait** — et ce n'est pas une facilité : sans
  précache il n'y a pas de coquille périmée, donc aucun ancien nom à demander.
  L'invariant est vide, pas contourné. Le test le prouve dans les deux sens, sur le
  même build.
  
  Éprouvée sur un cas réel avant publication : le build de `mister-settle` avant
  correctif rend `1 défaut` en nommant `sentry-DajRfw-G.js`, celui d'après rend
  `0 défaut`.

## 6.7.1

### Patch Changes

- f597c0c: Les types de `speech` suivent enfin son code
  
  La 6.7.0 a publié `listVoices`, `onVoicesChanged` et l'option `voiceName` de
  `speak` dans `speech.js`, mais `speech.d.ts` est resté celui de la 6.6.1 : la
  nouvelle API était **invisible depuis TypeScript**. Un consommateur recevait
  `has no exported member 'listVoices'` et `Expected 1-2 arguments, but got 3`.
  
  Les `.d.ts` de ce paquet sont écrits à la main — rien ne les régénère — et le
  test de parité existant ne vérifiait que **l'existence** du fichier. Il en
  compare désormais les **noms exportés**, ce qui a révélé cinq autres décalages,
  tous déclarés au passage : `urlObjetUtilisable` et `installeUrlObjet`
  (`./vitest-setup`), `paletteFromCss`, `pngDimensions` et `manifestScreenshots`
  (`./vite-pwa`).
  
  Aucun changement d'exécution : ce correctif n'ajoute que des déclarations.

## 6.7.0

### Minor Changes

- 0e15c44: `speech` : laisser l'utilisateur choisir sa voix
  
  `listVoices(lang)` rend les voix d'une langue, `onVoicesChanged(rappel)` prévient
  quand elles arrivent (`getVoices()` est vide au premier appel), et
  `speak(text, lang, { voiceName })` emploie celle qu'il a désignée.
  
  C'est la seule réponse possible à une voix qui articule mal, car aucune API
  n'expose la qualité d'une voix. Mesuré le 21/09/2026 : `Microsoft Hortense`,
  première voix française de Windows et donc celle que `pickVoice` retient,
  prononce « cinq » de travers dès qu'une ponctuation le précède — « Résultat : 5. »,
  « Résultat: 5. » et « Résultat, 5. » sont fautifs, tandis que `Julie` et `Paul`,
  même machine et mêmes phrases, sont justes. Aucune reformulation ne sauve le cas :
  la virgule échoue comme les deux-points, or une énumération en demande.
  
  Et l'utilisateur n'a aucun recours ailleurs : relevé sur Firefox 156, **les cinq
  voix rendues portent `default: false`**, y compris celle du système. Le critère
  `voice.default` de la 6.6.1 y est donc inerte, et changer la voix par défaut de
  Windows ne modifie pas ce que lit l'application.
  
  La préférence est retenue par `name` et non par `voiceURI` : sur une même
  machine, Chrome rend `"Microsoft Hortense - French (France)"` là où Firefox rend
  `"urn:moz-tts:sapi:Microsoft Hortense - French (France)?fr-FR"`. Une voix
  inconnue ou d'une autre langue est ignorée au profit de `pickVoice` — jamais du
  silence.

## 6.6.1

### Patch Changes

- ce8200b: `speech` : la voix par DÉFAUT du système gagne dans sa langue
  
  **Régression de la 6.6.0, et c'est moi qui l'ai introduite.** `pickVoice`
  prenait la PREMIÈRE voix de `getVoices()` correspondant à la langue. Elle
  imposait donc une voix là où les applications laissaient auparavant le moteur
  prendre celle du système — sans que personne l'ait demandé.
  
  Le défaut était invisible sur la machine où la fonction a été écrite : sa voix
  par défaut (`Microsoft Hortense`) est **aussi la première de la liste**. Il ne
  se voit que là où les deux diffèrent.
  
  Or `voice.default` est le choix **explicite** de l'utilisateur dans ses
  réglages système, tandis que l'ordre de `getVoices()` n'est spécifié nulle
  part — il varie par navigateur et par plateforme.
  
  ## La règle, désormais
  
  1. **La langue est la seule contrainte dure.** Aucune voix qui la parle →
     `null`, et le moteur décide depuis `utterance.lang`. Inchangé.
  2. **Dans la langue, `voice.default` gagne.**
  3. La région (`fr-FR` contre `fr-CA`) ne départage qu'ensuite : mieux vaut la
     voix qu'on a choisie avec un accent d'ailleurs qu'une voix qu'on n'a pas
     choisie.
  
  Une voix par défaut d'une AUTRE langue ne compte pas — la langue reste
  au-dessus.
  
  Trois tests neufs, dont la contre-épreuve : rétablir « la première qui
  correspond » en fait tomber deux.

## 6.6.0

### Minor Changes

- 29988e4: `FamilyApps` : les groupes naissent DÉPLIÉS, et le repli se souvient
  
  **Le défaut était à l'envers.** Les groupes de `groupBy` naissaient repliés,
  sur un écran qui annonce déjà « Nos autres applications » : on payait un clic
  pour voir ce qu'on venait de demander. Ils s'ouvrent maintenant, tous, et le
  geste de l'utilisateur est retenu.
  
  **Le second défaut ne se voyait pas, et il coûtait plus cher : `axe` ne lit pas
  un `<details>` fermé.** Toute app qui auditait sa page d'à-propos validait donc
  une grille dont aucun contenu n'avait été analysé — une règle qui passe sans
  avoir rien lu. Dépliés, les dix-neuf cartes entrent dans l'audit.
  
  Le repli choisi est retenu sous **`dwc_family_groups`**, clé FAMILLE comme
  `dwc_theme` et `dwc_locale`. Les applications partagent une origine : replier
  « Santé » dans l'une le replie dans toutes — voulu, puisque le catalogue est le
  même partout. Une clé par app obligerait à refermer dix-neuf fois le même
  groupe.
  
  Rien à changer chez les adoptants : `<FamilyApps groupBy="category" />` se
  comporte désormais ainsi. Pour renoncer à la mémoire sans renoncer au
  regroupement, passer `groupStorageKey={null}` — les groupes s'ouvrent alors à
  chaque visite.
  
  **L'élément reste celui du navigateur.** La mémoire n'ajoute qu'un `onToggle` :
  le clavier, l'annonce « replié / déplié » et la recherche dans la page
  continuent de venir avec `<details>`. Rien n'est réimplémenté, et un stockage
  refusé (mode privé) ne fait que perdre le souvenir.
  
  **La mémoire ne s'écrit que sur un geste**, jamais au montage. Sans cette
  garde, le composant graverait son propre défaut au premier rendu et aucun
  changement de défaut n'atteindrait plus un appareil déjà visité.
  
  Le cas « un groupe d'un seul élément s'ouvre d'office » disparaît : tout s'ouvre,
  la règle n'avait plus d'objet.
  
  ## ⚠ À vérifier chez les adoptants : les e2e qui attendaient un repli
  
  Une spec qui affirme `[data-dwc="family-app"]` **caché** échoue désormais. Trois
  existaient au 21/09/2026 — `mister-doc`, `bac-sable` et sa copie dans le miroir
  `mister-family-map`. Les chercher avant de relever :
  
  ```bash
  grep -rln "family-app" --include=*.spec.ts */e2e/
  ```
  
  Le remède est plus court que l'ancien : la grille étant dépliée, il n'y a plus
  de `summary` à cliquer avant d'appeler `axe`.
- 31e487d: `speech` : l'annonce ne se fait plus couper la fin, et choisit sa voix
  
  **Le défaut se signale toujours sur une VALEUR, et la valeur n'y est jamais
  pour rien.** Un utilisateur d'Android a rapporté « sur le chiffre 5 l'annonce
  est incorrecte ». Le 5 n'avait rien de particulier : il était seulement le
  dernier mot. Ce qui sautait, c'était la FIN de la phrase — or la fin d'une
  annonce est presque toujours la donnée utile, un score, un résultat.
  
  Deux défauts de Chrome, tous deux dans ce module depuis sa promotion :
  
  **1. Aucune référence n'était gardée sur l'utterance.** Un
  `SpeechSynthesisUtterance` que plus rien ne référence peut être ramassé par le
  ramasse-miettes **pendant qu'il parle** : le son s'arrête net. Le module en
  tient désormais une jusqu'à `onend`/`onerror`, puis la relâche.
  
  **2. `cancel()` puis `speak()` dans le même tour de boucle.** `cancel()` est
  asynchrone : l'enchaînement fait avaler le début — parfois la totalité — de la
  nouvelle phrase, et c'est nettement pire sur Android. On n'annule désormais
  **que** s'il y a quelque chose à interrompre (`speaking || pending`), puis on
  laisse 120 ms au moteur. Une annonce plus récente remplace celle qui attendait
  encore son tour.
  
  ## `pickVoice` — nouveau, et ce qu'il refuse de faire
  
  L'idée vient de `mister-molkky`, seule app du parc à choisir une voix plutôt
  que de poser `utterance.lang` et d'espérer. Sa mécanique est reprise ; **son
  repli ne l'est pas.** Elle retombait sur `voix[0]`, la première de la liste,
  quelle que soit sa langue — c'est exactement ce qui fait lire du français par
  une voix anglaise.
  
  Trois niveaux ici, et le dernier est « aucune » :
  
  1. l'étiquette exacte (`fr-FR`) ;
  2. la même **langue** (`fr-CA` pour un `fr-FR` demandé) ;
  3. `null` — le moteur décidera depuis `utterance.lang`, ce qu'il fait mieux
     qu'un choix arbitraire.
  
  `getVoices()` rend un tableau **vide** au premier appel sur la plupart des
  navigateurs : mesuré sur miss-dice, 0 voix juste après le chargement et 3 après
  `voiceschanged`. Le module écoute donc cet évènement et relit sa liste — sans
  quoi la toute première annonce d'une session partirait sans voix.
  
  ## Rien à changer chez les adoptants
  
  `speak(text, lang)` garde sa signature et son contrat. Son `true` signifie
  toujours « énoncé **planifié** » — simplement, avec le délai de reprise, il peut
  partir au tour de boucle suivant.
  
  Le sous-chemin `./speech` n'avait **aucun test** ; il en a neuf, dont les
  contre-épreuves des deux défauts et du repli refusé.
  
  ## À faire côté applications
  
  `miss-dice` porte une **copie locale** (`src/a11y/speech.ts`), corrigée le
  21/09/2026 par mister-guiiug/miss-dice#90 ; elle peut disparaître au profit de
  ce module. `mister-molkky` porte `src/tts.ts`, encore atteint par les deux
  défauts. Ce sont les deux seules copies du parc au relevé du 21/09/2026.
- f5916ab: Cohabitation TypeScript 6 + 7 : le bin `pwa-typecheck-7` et l'entrée de CI
  
  **TypeScript 7 ne peut pas REMPLACER la 6 dans ce parc**, et ce n'est pas de la
  prudence : `typescript-eslint` refuse la 7.0 par une assertion à l'import, donc
  ESLint meurt pour TOUS les fichiers du dépôt, pas seulement pour les règles
  typées. Sa plage de pairs le dit aussi — `>=4.8.4 <6.1.0`, canary comprise — et
  le support amont ne vise que TS ≥ 7.1 (typescript-eslint#10940, ouverte).
  
  La seule disposition qui laisse vivre les deux est celle que Microsoft documente
  sous « running side-by-side with TypeScript 6.0 » :
  
  ```
  typescript      ~6.0.3                 ce que typescript-eslint résout
  typescript-7    npm:typescript@~7.0.2  le compilateur natif, en second avis
  ```
  
  **Mesuré avant d'être outillé** : les deux compilateurs ont été passés sur les
  **22 dépôts** du parc, sur le même état, et comparés diagnostic par diagnostic —
  **2 174 fichiers lus, ZÉRO divergence**. La 7 accepte aujourd'hui tout ce que la
  6 accepte. Le second avis ne sert donc pas à réparer quelque chose : il sert à
  voir venir.
  
  ## `pwa-typecheck-7`
  
  Promu de `miss-ticket`, seule app à avoir demandé cette disposition. Avec deux
  gardes que la copie locale n'avait pas, et qui viennent chacune d'une erreur
  commise en mesurant :
  
  **GARDE 1 — un tsconfig « solution » ne compile rien.** Vingt apps du parc
  type-vérifient par `tsc -b`, et leur `tsconfig.json` racine porte `files: []` +
  des `references`. Un `tsc --noEmit -p tsconfig.json` y lit **zéro fichier**, sort
  0, et met 130 ms : l'avis dirait « OK » sans avoir rien lu. Le bin suit donc les
  références jusqu'aux projets qui portent du code. Et `--noEmit` par projet, pas
  `tsc -b`, qui écrirait `.d.ts` et `.tsbuildinfo` — un second avis n'a pas à
  salir la copie de travail.
  
  **GARDE 2 — zéro fichier lu ÉCHOUE.** Le bin compte les fichiers du dépôt
  réellement lus et refuse de conclure sur un compte nul. Un contrôle qui ne lit
  rien et se déclare vert est pire que pas de contrôle.
  
  L'alias absent, le message dit comment l'installer **et pourquoi en alias** :
  sans ce « pourquoi », la correction naturelle est de remplacer `typescript`, ce
  qui éteint le lint du dépôt.
  
  ## `pwa-ci.yml` : `run-type-check-7`
  
  **Opt-in (défaut `false`) et NON bloquant.** Par défaut à `true`, l'étape
  rendrait rouges d'un coup les vingt dépôts qui n'ont ni l'alias ni le script.
  
  `continue-on-error` seul ne suffit pas — un pas en échec sous ce drapeau
  s'affiche en gris et se rate. L'étape écrit donc son verdict dans le résumé du
  job, et lève une annotation quand les deux compilateurs divergent : c'est la
  divergence qui est l'information, pas le succès.
  
  ## Adopter, côté app
  
  ```
  npm i -D "typescript-7@npm:typescript@~7.0.2"
  ```
  
  puis `"type-check:7": "pwa-typecheck-7"` et `run-type-check-7: true` dans le
  caller. `type-check` (TypeScript 6) reste le contrôle de référence.
  
  Le prix est réel et se dit : un second compilateur par dépôt (~31 Mo installés),
  et un build qui accepte ce que l'information de types du lint ne juge pas avec la
  même version. Le jour où typescript-eslint#10940 se ferme, l'alias, le bin et
  l'entrée de CI disparaissent ensemble.

## 6.5.0

### Minor Changes

- 923b415: `FamilyApps` : deux props qui reprennent ce que les apps écrivaient en CSS.
  
  Relevé sur les treize apps du parc qui habillent cette grille à la main :
  **treize sur treize** remplacent la grille responsive par une colonne unique, et
  **neuf sur treize** masquent le `<h3>` en `display: none` parce que l'écran
  annonce déjà sa section. Deux décisions unanimes ou presque, qu'aucune prop ne
  savait exprimer — chaque app les repayait donc en règles.
  
  - `layout: 'list'` force une colonne, quelle que soit la largeur. Le défaut
    `'grid'` ne bouge pas : quatre apps rendent la grille en pleine page.
  - `showTitle: false` ne rend pas le titre. Le `aria-label` de la `<section>`
    porte le même texte : la région reste nommée.
  - La carte se relève d'un pixel au survol — huit apps sur treize avaient ajouté
    ce même geste. Éteint sous `prefers-reduced-motion`.

## 6.4.0

### Minor Changes

- 56ca351: `FamilyApps` sait regrouper les cartes en replis : `groupBy`
  
  **Dix-neuf applications à faire défiler, ça n'est plus une grille, c'est un
  mur.** `groupBy: 'category'` rend un `<details>` par catégorie du catalogue,
  chacun annonçant son compte : dix-neuf lignes en deviennent sept.
  `'maturity'` groupe de la même façon, pour une app qui préfère séparer ce qui
  est stable de ce qui ne l'est pas.
  
  ```jsx
  <FamilyApps currentAppId="miss-dice" groupBy="category" />
  ```
  
  **Rien ne change sans la prop.** Absente, la grille reste exactement celle
  d'avant — même balisage, même CSS.
  
  **`<details>`/`<summary>` natifs**, pas un bouton et un `aria-expanded`
  maison : le clavier, l'annonce « replié / déplié » et la recherche dans la
  page viennent avec, sans une ligne de JavaScript ni un état à synchroniser.
  
  **Les groupes d'un seul élément restent dépliés.** Le catalogue en porte —
  `education` n'a qu'une app. Un repli qui cache une ligne coûte un clic pour ne
  rien gagner.
  
  **Adopter ne coûte rien aux vingt apps.** La liste interne garde
  `data-dwc="family-app-list"` : le CSS déjà écrit pour la grille continue de
  s'appliquer à l'identique, et il n'y a que `family-app-group` à habiller —
  `components.css` le fait déjà pour qui l'importe.
  
  L'ordre des groupes suit le catalogue, pas leur taille : il ne bouge donc pas
  quand une app naît. Une valeur hors catalogue, ou une facette absente, est
  rendue après les autres sous son propre nom plutôt qu'avalée en silence — un
  test à fixtures le tient, éprouvé par mutation.
  
  Nouveau groupe de libellés `categories`, dans les sept langues.

### Patch Changes

- 58dad3a: `BottomNav` cesse d'écraser les props d'un `linkComponent` maison — régression
  de la 6.3.1.
  
  **Ce qui cassait.** La 6.3.1 passait `'aria-busy': attend ? 'true' : undefined`
  et `'data-pending'` au composant de lien **dans tous les cas**, y compris quand
  l'app ne délègue pas la navigation. Sur le `<a>` par défaut, cela ne coûte
  rien : React n'écrit pas un attribut dont la valeur est `undefined`. Mais un
  `linkComponent` MAISON reçoit ces props en objet et les étale :
  
  ```jsx
  const LienDeMenu = ({ to, ...reste }) => (
    <Link to={to} aria-busy={enAttente === to} {...reste} />
  );
  ```
  
  L'étalement vient **après**, la clé **existe**, et sa valeur `undefined` écrase
  celle de l'app. **Quatre dépôts du parc écrivent exactement cette ligne** —
  mister-settle, miss-genius, mister-doc, mister-footcoach, c'est-à-dire ceux qui
  avaient dû contourner cette barre avant qu'elle sache attendre. La 6.3.1 leur a
  éteint leur propre `aria-busy`. Mesuré dans les deux sens sur mister-settle :
  `App.nav.test.tsx` vert en 6.2.0, rouge en 6.3.1, même fichier, seule la plage
  change.
  
  **Ce qui change.** Une clé n'est posée que quand ce composant a un avis. Sans
  `navigate`, il n'en a aucun sur l'attente ; sans `load`, aucun sur l'intention.
  Il se tait donc, et le lien de l'app garde ce qu'il écrit.
  
  `aria-current` et `data-current` restent posés dans les deux états, et c'est
  délibéré : l'état courant, lui, est calculé ici — c'est même le défaut que
  cette barre existe pour fermer.
  
  **Pourquoi le test ne l'a pas vu.** L'en-tête promettait « sans `navigate`,
  rien ne change : pas un attribut de plus », et un test le vérifiait — sur le
  lien PAR DÉFAUT. C'était vrai du DOM et faux des props. Deux tests montent
  désormais un composant de lien maison, dans les deux états : sans `navigate`
  l'app garde son `aria-busy`, avec `navigate` la barre le reprend.

## 6.3.1

### Patch Changes

- e0b0ccb: Node 26.9.0 partout dans la CI, et ESLint 10.11.0.
  
  **Node 26.2.0 → 26.9.0**, dans les cinq réutilisables (`pwa-ci`, `pwa-deploy`,
  `pwa-lighthouse`, `pwa-worker-deploy`, `npm-publish`), l'action composite
  `setup-pwa`, le `.nvmrc`, les six workflows propres à ce dépôt et le gabarit.
  Les vingt et une apps héritent du défaut sans rien écrire : aucune ne passe
  `node-version`.
  
  **La matrice suit** : `['22', '26.9.0']`. Le plancher promis reste `>=22` et
  continue d'être éprouvé — le jour où une API retirée mord, ça rougit ici et non
  dans la vingtième app. Le ruleset, lui, n'exige plus qu'un nom stable
  (`tout-vert`), donc la matrice bouge sans toucher à une protection de branche :
  c'est exactement le cas pour lequel ce portail a été posé.
  
  **Un commentaire disait un fait, il reste vrai** : Node 26.2.0 embarquait npm
  11.13.0, le 26.9.0 embarque **11.19.1**. Le chiffre est relu sur l'index de
  nodejs.org, pas déduit du remplacement — une substitution en masse avait
  tranquillement laissé l'ancien.
  
  **Le conseil `nvmrc` du docteur cesse de pouvoir dériver.** Il nomme un numéro
  en dur, et il le doit : il s'exécute depuis le `node_modules` de l'app, où
  `.nvmrc` du socle n'est pas — le fichier ne fait pas partie du paquet publié.
  Un test l'amarre désormais au `.nvmrc` de ce dépôt : les deux montent ensemble
  ou la CI rougit. C'est la leçon de `v4`, figé à trois endroits et resté à
  réclamer un majeur périmé pendant toute une version.
  
  **ESLint 10.10.0 → 10.11.0** en développement. La plage des `peerDependencies`
  ne bouge pas (`^9.39.4 || ^10.0.0`) : elle acceptait déjà la 10.11.0, et les
  dix-huit apps qui l'ont prise la première n'ont rien eu à changer. Lint propre
  avant et après, 1 517 tests.

## 6.3.0

### Minor Changes

- 195fa07: `img-src` nomme l'origine de la famille — et l'icône de Mölkky maigrit de 1,28 Mo
  
  Relevé le 20/09/2026 sur `miss-badminton`, serveur de développement, dans la
  console du navigateur :
  
  ```
  Loading the image 'https://mister-guiiug.github.io/mister-footcoach/logo.svg'
  violates the following Content Security Policy directive:
  "img-src 'self' data: blob:". The action has been blocked.
  ```
  
  Dix-huit fois, pour un seul écran : la grille « Nos autres applications » de
  `FamilyApps` va chercher l'icône de chaque app sœur sur l'origine du parc.
  
  **La production n'a jamais été touchée, et c'est le cœur de l'affaire.** Les
  sites du parc SONT servis depuis `https://mister-guiiug.github.io` : `'self'`
  désigne déjà cette origine, et les icônes se chargent — vérifié dans un
  navigateur sur le site publié de `miss-badminton`, 18 sur 18. Ce qui échouait,
  c'est tout ce qui tourne en LOCAL, où la même politique désigne `localhost` :
  le serveur de développement des dix-sept apps publiées qui affichent la grille,
  et `vite preview` sur leur build.
  
  `cspPlugin` ajoute donc `FAMILY_ORIGIN` à `img-src`, en dev comme en prod. La
  politique déployée ne s'en trouve pas élargie — elle autorisait déjà cette
  origine sous un autre nom ; ce qui change, c'est que le local dit enfin la même
  chose que le déployé. Aucune option à poser : une case à cocher de plus, c'est
  vingt applications à modifier et une à oublier. Une liste qui vaut `["'none'"]`
  est laissée intacte, `'none'` devant rester seul.
  
  `mister-doc` y était arrivé le premier, **dans sa copie locale du plugin**, avec
  le bon commentaire (« en prod `'self'` suffit (même origine), l'entrée explicite
  sert au dev local »). Seize autres dépôts ont continué de cracher la même erreur
  pendant ce temps : c'est le défaut de la copie locale, pas celui de l'analyse.
  
  **Et une autre découverte, dans le même écran.** `mister-molkky` était inscrit au
  catalogue avec `logo.png` — **1 276 707 octets**, 1,28 Mo pour une vignette de
  40 px, le seul fichier du catalogue à dépasser 8 ko. Il partait vraiment sur le
  réseau, en production, chez les seize apps sœurs, à chaque ouverture de leur
  écran Paramètres. Le catalogue pointe désormais `icons/icon-192.png`, que l'app
  déclare elle-même dans son `index.html` : 23 663 octets, cinquante-quatre fois
  moins. Rien ne mesurait ce poids — un budget de bundle ne voit pas ce qui part
  chez le voisin.
  
  Nouveauté d'API : `FAMILY_ORIGIN` est exporté par `apps-catalog`. `pagesUrl` en
  dérive, pour que l'origine ne s'écrive qu'une fois.
- ee91f3f: Le clic qui répond, le morceau qui arrive avant, le repli qui se relit — trois
  comportements que le parc a réécrits dix fois le 20/09/2026, remontés ici.
  
  **`BottomNav navigate={navigate}`** — la barre pilote la navigation dans SA
  transition. react-router 7 et 8 enveloppent tout changement d'URL dans
  `startTransition`, et React 19 garde délibérément l'écran courant : le
  `<Suspense fallback>` d'une route ne paraît JAMAIS sur un clic (mesuré à froid :
  133 ms d'écran figé sur mister-settle, 161 sur mister-molkky, `aria-busy` faux
  d'un bout à l'autre). Dix apps ont corrigé cela le 20/09 en quatre formes, et
  quatre d'entre elles ont dû contourner cette barre : `onNavigate(item)` ne
  recevait pas l'évènement, donc ni `preventDefault`, ni touche de modification,
  ni transition ne pouvaient y passer — d'où un `linkComponent` maison et un
  contexte par app. Désormais, avec `navigate` : l'entrée cliquée porte
  `aria-busy` et `data-pending`, son icône cède la place au rôle `busy` (une
  pastille qui tourne, immobile sous `prefers-reduced-motion`), une zone vive
  `role="status"` HORS des liens annonce `nav.loading` dans les sept langues, et
  les clics à modificateur restent au navigateur. `onNavigate` reçoit l'évènement
  en second argument. Sans `navigate`, rien ne change : pas un attribut de plus.
  
  **`items[].load`** — le thunk du morceau, LE MÊME que celui passé à `lazy()` :
  la barre le tire à l'approche du pointeur, au focus ou au doigt, par le
  `prefetch` du socle (une fois, jamais sur `saveData` ni en 2g). Le socle avait
  déjà `react/use-prefetch` — zéro adoptant, treize copies à la main.
  
  **`react/use-retry-when-online`** — `useRetryWhenOnline(onFallback, retry, {
  graceMs })` : promu du `useReferentialRetry` de mister-miss-koh. Un service
  worker sert la PWA avant que la radio soit prête ; une app qui choisit alors un
  repli et ne relit jamais le garde toute la session. Une tentative par retour du
  réseau, après un répit, et le repli choisi sur délai est couvert aussi.
  
  **`isTransientMessage`** (`react/net`) — le motif que miss-uwh et mister-doc
  portaient au caractère près comme `shouldRetry` de leur file de synchro.
  
  **`pwa-doctor`** — deux dettes de plus, famille `source` : `prefetch-routes`
  (des routes paresseuses sans aucun préchargement) et `nav-attente` (des routes
  paresseuses sans retour au clic : ni `navigate` sur la barre, ni transition
  propre, ni frontière `key={pathname}`). Un dépôt dont les routes paresseuses ne
  sont atteintes par aucun lien interne (mister-miss-koh) répond par
  `pwaDoctor.refus`.
  
  Un rôle d'icône `busy` (`LoaderCircle` chez lucide, même tracé en repli) et une
  clé `nav.loading` entrent dans les contrats ; `lucideIconSet` et les sept
  dictionnaires les portent.

## 6.2.0

### Minor Changes

- 5d84cdd: `PrivacyNotice` dit enfin les deux destinataires réels, et la mesure n'est plus attribuée à Google.
  
  **Une erreur de fait, dans les sept langues.** Le panneau décrivait Google
  Analytics — « par Google Analytics », « un cookie de Google », « Google, qui les
  traite pour le compte de l'éditeur ». Il a été écrit le 16/09/2026 ; le parc est
  passé à PostHog (nuage européen) le 19, et rien n'a suivi ces textes. Aucun
  visiteur ne l'a lu — relevé du 19/09 : zéro des dix-sept applications ne monte ce
  panneau — mais le corriger avant l'adoption évitait de publier un destinataire
  faux sur dix-sept sites.
  
  **Une section nouvelle : les erreurs.** Dix-sept applications embarquent un DSN
  Sentry depuis le 19/09/2026, et `initSentry` s'exécute au chargement du module,
  donc AVANT toute question. Un visiteur qui refuse la mesure envoie quand même un
  rapport technique — message, pile, adresse de page, navigateur, adresse IP — dès
  qu'une erreur survient. Le panneau le dit désormais, et dit aussi que ce rapport
  ne suit pas le choix du bandeau.
  
  - `sentryDsn` — la section ne s'affiche QUE s'il est renseigné : annoncer un
    envoi qui n'a pas lieu est aussi faux que taire celui qui a lieu. Rien du DSN
    n'est rendu à l'écran, il ne sert que de signal.
  - `errorBasis` — mention d'exploitant, comme `controller` : le fondement de ces
    rapports ne peut pas être « votre consentement », et le socle ne peut pas le
    choisir à la place du responsable du traitement.
  
  **`retentionMonths` n'a plus de défaut.** Il valait 14 — la conservation posée
  sur les propriétés GA4, qui ne décrivent plus rien. Une durée non fournie
  s'affiche maintenant comme une mention manquante. `RETENTION_DEFAUT` reste
  exporté, `@deprecated`.
  
  Une application qui passait déjà `retentionMonths` n'est pas touchée. Une
  application qui comptait sur le défaut affichera `[À compléter]` à la place des
  14 mois — ce qui est le comportement voulu, la valeur n'étant plus vraie.

### Patch Changes

- 78aa15e: PostHog ne pose plus aucun cookie : `persistence: 'localStorage'`
  
  Signalé le 20/09/2026 sur deux sites du parc, dans la console de Firefox :
  « Le cookie "dmn_chk_01a0be81-…" a été rejeté car le domaine est invalide. »
  
  `dmn_chk_` est la **sonde de domaine de posthog-js**. Avant d'écrire son cookie
  de persistance, elle remonte l'hôte de la droite vers la gauche et pose un
  cookie jetable à chaque candidat. Sur `mister-guiiug.github.io` :
  
  ```
  dmn_chk_…=1;domain=.io;path=/;max-age=3         REJETÉ  (suffixe public)
  dmn_chk_…=1;domain=.github.io;path=/;max-age=3  REJETÉ  (suffixe public)
  dmn_chk_…=1;domain=.mister-guiiug.github.io;…   accepté, puis effacé
  ```
  
  Deux refus, donc deux lignes rouges chez **chaque visiteur Firefox des dix-huit
  sites qui mesurent**, à partir de leur deuxième visite.
  
  `cross_subdomain_cookie: false` était déjà posé et ne l'empêche pas :
  `PostHogPersistence.remove()` efface le cookie dans ses deux formes et porte un
  `true` **codé en dur** pour la seconde. Aucune option ne le désactive ;
  `remove()` tourne pendant `init`.
  
  `persistence: 'localStorage'` coupe la branche entière — mesuré sur le morceau
  déployé : douze écritures de cookie avec le défaut `'localStorage+cookie'`,
  **zéro** avec celui-ci.
  
  Ce n'est pas un pis-aller : sous un suffixe public, un cookie ne peut être que
  _host-only_, c'est-à-dire exactement la portée que `localStorage` donne déjà.
  La moitié « cookie » n'achète que le partage entre sous-domaines, précisément
  ce qui est impossible ici. Seule perte : l'identifiant ne voyage plus dans un
  en-tête de requête, ce dont aucune application du parc n'a l'usage.
  
  `cross_subdomain_cookie: false` reste posé — il décrit l'intention et sera
  honoré le jour où le parc quittera `github.io`.

## 6.1.1

### Patch Changes

- 597263e: `cspPlugin` ouvre `connect-src` à l'hôte du DSN Sentry
  
  **Les vingt sites du parc embarquaient un DSN et aucun n'autorisait Sentry.**
  Relevé le 19/09/2026 sur les CSP RÉELLEMENT servies : `connect-src` ne nomme
  `sentry.io` nulle part, alors que `VITE_SENTRY_DSN` est posé en variable sur
  chaque dépôt et que l'hôte d'ingestion se lit dans le bundle livré. Chaque
  enveloppe d'erreur partait dans le vide :
  
  ```
  Content-Security-Policy : … a empêché le chargement d'une ressource
  (connect-src) à l'adresse https://oXXX.ingest.de.sentry.io/api/…/envelope/
  ```
  
  Le parc croyait avoir une remontée d'erreurs. Il n'en avait aucune.
  
  **Pas d'option à poser, et c'est voulu.** Une case à cocher de plus, c'est
  vingt applications à modifier et une à oublier. Le DSN EST la déclaration : le
  greffon lit `VITE_SENTRY_DSN` dans la configuration que Vite a déjà résolue et
  ajoute **l'origine exacte** qu'il y trouve. Sans DSN — fork, développement, app
  sans observabilité — rien n'est ajouté ; avec un DSN illisible, rien non plus,
  et le build ne casse pas.
  
  **L'origine, jamais un joker** : `https://*.ingest.de.sentry.io` ouvrirait la
  politique aux projets de tous les autres comptes hébergés là. Ni la clé
  publique du DSN ni le numéro de projet ne se retrouvent dans la politique —
  deux assertions le tiennent.
  
  Vérifié par un vrai build Vite, et pas seulement en test :
  
  ```
  connect-src 'self' https://eu.i.posthog.com https://eu-assets.i.posthog.com https://o42.ingest.de.sentry.io
  ```
- 7134b25: `cspPlugin` fait taire la sonde `new Function` de zod
  
  **Seize apps du parc journalisent une violation de CSP à chaque visite**, et
  c'est notre propre politique qui la provoque :
  
  ```
  Content-Security-Policy : les paramètres de la page ont empêché
  l'exécution d'une « eval » JavaScript (script-src)          util.js:229
  ```
  
  Rien ne casse. `allowsEval` (`zod/v4/core/util.js`) tente `new Function("")`
  dans un `try/catch` pour savoir s'il peut compiler un chemin de parsing rapide ;
  `script-src` sans `'unsafe-eval'` refuse, zod retombe sur le chemin lent. Le
  commentaire de zod le dit lui-même : « strict CSPs report the caught
  `new Function` as a `securitypolicyviolation` even though the throw is
  swallowed ». Le remède est fourni par zod : `config({ jitless: true })`.
  
  **Et ça ne coûte aucune performance.** Mesuré : sous CSP, `allowsEval` rend
  déjà `false`, donc le compilateur ne tourne jamais. `jitless` ne retire que la
  question, pas une capacité.
  
  **Le placement est tout le problème, et c'est pourquoi ça vit ici.** La sonde
  part à la CONSTRUCTION du premier `z.object()` — mesuré : importer zod n'en
  déclenche aucune. Or ces schémas sont des constantes de module : un `z.config()`
  posé dans le corps de `main.tsx` arriverait APRÈS, les imports étant évalués
  avant le corps de celui qui les importe. Il faudrait le poser dans chacun des
  quarante et un fichiers qui construisent un schéma, sur treize dépôts. Un alias
  de build (`/^zod$/` → un module d'amorce qui appelle `config` puis réexporte
  zod à l'identique) le fait une fois, et personne ne peut l'oublier.
  
  **Au build seulement** : en développement, l'alias sortirait zod du
  pré-bundling de Vite et le ferait servir en une centaine de modules bruts. Ce
  qui est corrigé ici, ce sont les sites déployés.
  
  Vérifié dans un vrai navigateur, deux builds de la même page, même CSP, seul le
  bundle change :
  
  ```
  sans : 1 violation script-src, à la ligne de allowsEval
  avec : 0 violation — et le schéma accepte et refuse les mêmes valeurs
  ```
  
  Sans zod installé, ou avec un manifeste d'une forme imprévue, aucun alias n'est
  posé et le build ne change pas.
- 797c888: `liens-famille` : une sortie anticipée aiguille, elle aussi
  
  Le contrôle reprochait « code source + soutien sur tous les écrans » à une
  coquille qui n'en montre qu'un. `sansCondition` ne lisait que les **120
  caractères collés devant la balise** : un `&&`, un ternaire ou un `)return` à
  cet endroit-là, il les voit ; un `if (mode !== 'roll') return <Jeu />;` vingt
  lignes plus haut, non.
  
  C'est la forme d'une application sans routeur qui aiguille par sortie
  anticipée. Mesuré sur `miss-dice` le 19/09/2026 : **1 090 caractères** entre le
  garde et la balise, commentaires retirés — et ses liens ne touchent jamais un
  plateau de jeu, contrairement à ce que la dette affirmait.
  
  Le contrôle reconnaît désormais un `if` dont le corps REND quelque chose, dans
  une fenêtre bornée à 2 000 caractères. Trois garde-fous, tenus par des tests :
  
  - **le motif est étroit** — `if (!pret) return null;` n'aiguille rien, et un
    pied de page rendu après lui est bien sur tous les écrans ;
  - **le jeton est tempéré** (`(?:(?!return)[^{}])`) — un simple `[^{}]`
    enjambait le `return null;` du garde pour atteindre le `return (<div>` de la
    ligne suivante, et tout garde, même muet, dédouanait la coquille ;
  - **la fenêtre est bornée** — au-delà, l'aiguillage appartient sans doute à un
    autre composant du même fichier.
  
  Se tromper ne cache rien : une coquille clémentée à tort ne devient pas « en
  règle », elle retombe dans le compte des écrans, citée par son nom. Vérifié sur
  les vingt dépôts du parc, avant et après : **un seul verdict change**, celui
  qui était faux.

## 6.1.0

### Minor Changes

- 7eb71e4: Les trois gestes communs sont instrumentés — installation, mise à jour, partage.
  
  Le parc mesurait ses vues de page et rien d'autre. L'entonnoir « visite →
  interaction » créé d'office par PostHog restait donc à **zéro**, et pour une
  raison structurelle : son étape 2 vise `$autocapture`, que l'ADR 0012 a coupée
  parce qu'elle enregistre le texte des éléments cliqués — sur `mister-cim10`, des
  libellés de diagnostic. Aucune application n'appelait `trackEvent`.
  
  **LE LEVIER N'EST PAS DANS LES APPLICATIONS.** Trois gestes sont COMMUNS aux
  dix-neuf : installer, mettre à jour, partager. Les instrumenter dans le socle
  les donne à toutes d'un coup, du même nom et au même endroit — là où dix-neuf
  instrumentations à la main auraient donné dix-neuf vocabulaires.
  
  ### Trois noms, et le détail dans les propriétés
  
  | événement      | propriétés                                                                       |
  | -------------- | -------------------------------------------------------------------------------- |
  | `installation` | `etape` (`proposee`, `acceptee`, `refusee`, `reportee`), `methode`, `plateforme` |
  | `maj`          | `etape` (`proposee`, `appliquee`, `reportee`)                                    |
  | `partage`      | `resultat` (`shared`, `copied`, `cancelled`, `failed`)                           |
  
  Dix-neuf applications partagent un projet : une liste d'événements courte est ce
  qui le garde lisible, et PostHog ventile par propriété aussi bien que par
  événement. `GESTES` et `ETAPES` sont exportés — une application qui instrumente
  un geste qui lui est propre suit la même forme au lieu d'inventer la sienne.
  
  ### Ce que ces événements répondent, et que rien ne disait
  
  - **L'invite d'installation marche-t-elle ?** `proposee` est une IMPRESSION, pas
    un geste, et elle est indispensable : sans dénominateur, un taux
    d'acceptation ne se calcule pas. Le parc a consacré une campagne entière à
    cette invite sans jamais savoir si elle convertissait.
  - **Les gens prennent-ils les mises à jour ?** Le parc a choisi
    `registerType: 'prompt'` plutôt qu'`autoUpdate` — un déploiement ne recharge
    plus la page sous les doigts de l'utilisatrice. Le prix de ce choix est
    qu'une version peut n'être jamais prise, et personne ne le savait.
  - **Combien de partages retombent sur le presse-papiers ?** Le `share` du socle
    ne sait partager que du texte ; cette limite se mesure désormais au lieu de se
    supposer.
  
  ### Trois pièges, et le test de chacun
  
  - **L'impression ne part qu'une fois.** `StrictMode` monte deux fois : sans
    garde par `ref`, `proposee` doublerait et tout taux d'acceptation serait
    divisé par deux, sans qu'aucune alerte ne le signale.
  - **Le clic ne vaut pas installation.** La boîte native s'ouvre, et c'est elle
    qui décide : l'issue vient de `promptInstall()`, pas du clic. Compter sur le
    clic gonflerait le taux de moitié.
  - **`maj/appliquee` part AVANT `update()`.** La mise à jour recharge le
    document ; PostHog met en file et vide par lots, et le rechargement emporte la
    file. Un événement posé après ne partirait jamais.
  
  ### Et la règle qui ne se négocie pas
  
  **Aucune valeur libre.** Le partage n'envoie ni titre, ni texte, ni URL : ils
  portent le contenu de l'utilisateur. Un test l'affirme en cherchant ces valeurs
  dans l'événement sérialisé — instrumenter à la main ne servirait à rien si
  c'était pour reconstituer le risque au nom duquel `autocapture` a été coupée.
  
  Rien ne part sans consentement, et c'est également testé : les trois composants
  ignorent tout du consentement, c'est `trackEvent` qui refuse.
  
  Poids mesuré sur le squelette : **+0,4 kB gzip**, préchargé compris.
- 19fd792: Le vocabulaire des gestes MÉTIER, et l'alarme qui empêche d'y glisser du texte libre.
  
  Les trois gestes communs (`installation`, `maj`, `partage`) couvrent ce que le
  socle possède. Restent les gestes propres à chaque application — lancer un dé,
  exporter un bilan, coter un compte-rendu — que dix-huit dépôts vont poser.
  
  **CINQ NOMS, PAS QUARANTE.** Le nom de l'application est déjà porté par
  `app_name` : le détail va dans les propriétés, jamais dans le nom de
  l'événement. Un nom par app et par geste rendrait la liste d'événements
  illisible dès la première semaine — et c'est la première chose qu'on voit en
  ouvrant le projet.
  
  | événement      | propriétés                                      | exemple                           |
  | -------------- | ----------------------------------------------- | --------------------------------- |
  | `creation`     | `objet`                                         | une dépense, un lieu, un scénario |
  | `export`       | `format`                                        | `pdf`, `csv`, `png`               |
  | `partie`       | `etape` (`demarree`, `terminee`)                | un match, une manche              |
  | `operation`    | `nom`, `etape` (`lancee`, `reussie`, `echouee`) | une analyse, une pause de projet  |
  | `consultation` | `objet`                                         | là où lire EST l'usage            |
  
  `demarree` sans `terminee` ne veut rien dire, et l'inverse non plus : c'est leur
  **rapport** qui répond — combien de parties vont au bout. Et une opération qui
  échoue est au moins aussi instructive qu'une réussie.
  
  ### L'alarme qui manquait
  
  Toute la privauté de ce dispositif tient à une règle qu'aucun type ne peut
  exprimer : **les propriétés ne portent que des valeurs énumérées**. Le jour où
  quelqu'un écrit `trackEvent('creation', { titre: saisie })`, rien ne casse, rien
  ne prévient, la CI reste verte — et du texte d'utilisateur part chez le
  sous-traitant. Soit exactement ce pour quoi `autocapture` a été coupée.
  
  `trackEvent` avertit donc, **hors production**, quand une valeur ressemble à du
  texte libre.
  
  **On ne valide PAS une liste fermée**, et c'est délibéré : le socle ne peut pas
  connaître les `objet` de dix-huit applications. On détecte ce qui ne peut pas
  être un jeton — une **espace**, ou plus de **quarante caractères**. Un libellé
  saisi en a presque toujours ; `pdf`, `depense`, `mister-cim10` n'en ont jamais.
  Viser plus large ferait crier sur `fr-FR` ou `6.1.0`, et une alarme qui crie à
  tort finit ignorée.
  
  Trois précautions : les événements de PostHog (`$pageview` et ses
  `$current_url` / `page_title`) sont **exemptés**, ils portent légitimement du
  texte libre ; l'alarme ne crie **qu'une fois par clé**, pour ne pas noyer la
  console d'une boucle de rendu ; et **l'événement part quand même** — avertir
  l'auteur est utile, l'avaler en silence serait un second défaut.

## 6.0.1

### Patch Changes

- 44abccc: `pwa-doctor` LIT le majeur du socle au lieu de le figer — il exigeait encore `@v4` depuis la 6.0.0.
  
  Le contrôle `wf-v3` compare les `uses:` du dépôt à l'étiquette majeure flottante du socle. La cible était écrite en dur : `@(?!v4\b)`. À la 6.0.0, un dépôt correctement monté en `@v6` se voyait donc reprocher **la bonne valeur**, et `--strict` refusait son build. Le contrôle accusait ce qu'il était censé récompenser.
  
  **LE DOCTEUR EST LE SOCLE**, et c'est ce qui rend la lecture juste. Il s'exécute depuis le `node_modules` de l'application : sa version EST celle dont l'application dépend. Une app sur `^4.21.3` lance le docteur 4 et doit référencer `@v4` ; une app sur `^6.0.0` lance le docteur 6 et doit référencer `@v6`. Il n'y a jamais eu besoin d'écrire le chiffre.
  
  C'est **le même défaut que `workflows.test.mjs` portait** et qui avait été corrigé de la même façon lors de la 5.0.0. Il restait ici — dans le fichier qui le dit à vingt dépôts.
  
  ### Ce qui change
  
  - `MAJEUR` est lu dans le `package.json` du paquet ;
  - le motif de `wf-v3` se construit à l'exécution, **antislashs doublés** : dans un gabarit, `\s` s'évanouit avant d'atteindre `RegExp`, et le motif se met alors à tout accepter sans qu'un test le voie — le parc a déjà payé exactement cette erreur ;
  - les cinq gestes conseillés (`pwa-lighthouse.yml@…`, `cleanup-runs.yml@…`, `pwa-supabase-keepalive.yml@…`, `pwa-deploy.yml@…`, le repli SPA) nomment le majeur courant au lieu d'en figer un.
  
  ### Ce que le test tient désormais
  
  Un dépôt référençant le majeur **courant** ne produit aucune dette ; le majeur **précédent** en produit toujours une, dont le geste nomme la cible courante. Les deux côtés lisent la version : la figer dans le test aurait fait passer une tautologie pour une preuve. Les onze dépôts factices des autres cas lisent aussi, au lieu de fixer `@v4`.
  
  ### Et une affirmation démentie par le navigateur
  
  `ANALYTICS_HOSTS` de `vite-csp` documentait l'hôte `eu-assets.i.posthog.com` en `script-src` comme une **précaution**, au motif que « quand `posthog-js` est installé en dépendance, tout est dans le bundle et rien n'est chargé de là ».
  
  C'est faux. Mesuré le 19/09/2026 sur le squelette **construit** et servi — le mode développement ne prouverait rien, `cspPlugin` y posant `'unsafe-inline'` :
  
  ```
  https://eu-assets.i.posthog.com/array/<clé>/config.js
  initiatorType: "script", responseStatus: 200
  ```
  
  `posthog-js` va chercher sa configuration distante à **chaque `init`**. Une CSP qui omettrait cet hôte couperait la mesure en silence — précisément le mode de panne que ce fichier décrit deux paragraphes plus haut. Aucun changement de comportement : l'hôte était là et il y reste. Ce qui change, c'est qu'on sait pourquoi.

## 6.0.0

### Major Changes

- PostHog en Europe remplace Google Analytics.
  
  Décision du 18/09/2026, `pwa-starter-kit/docs/adr/0012-posthog-en-europe.md`.
  **Le motif n'est pas la mesure.** Au volume du parc — relevé le même jour, 14 à
  59 événements par propriété sur trois jours, soit ~180 par jour pour dix-huit
  applications — GA4 faisait très bien le travail. Ce qui a tranché, c'est que
  **aucune application ne porte de mention légale** alors que `mister-cim10`
  reçoit du texte clinique, et que GA4 rend cette dette incompressible : un cookie
  nécessaire donc un bandeau obligatoire, un transfert hors UE à assumer, une
  durée à publier.
  
  **L'API PUBLIQUE NE CHANGE PAS DE FORME.** `initAnalytics`, `trackEvent`,
  `trackPageView`, `setAnalyticsConsent`, `usePageViews`, `ConsentBanner`,
  `ConsentSettings`, `PrivacyNotice` gardent leurs noms et leurs contrats. Une
  application ne change qu'un nom de propriété — c'est tout l'intérêt d'avoir mis
  la mesure dans le socle plutôt que dans vingt `index.html`.
  
  ### Ce qui change pour une application
  
  `gaMeasurementId` → **`posthogKey`** (`phc_…`), variable `VITE_GA_MEASUREMENT_ID`
  → **`VITE_POSTHOG_KEY`**. `posthogHost` et `loader` sont facultatifs.
  
  **`gaMeasurementId` reste acceptée UNE version, et elle crie.** Les dix-neuf
  applications du parc la passent aujourd'hui : la refuser d'emblée casserait leur
  `tsc` à la seconde de la publication, toutes en même temps. Mais un `G-…` n'est
  d'aucun usage à PostHog — un avertissement en console dit donc, en clair, que
  **aucune mesure ne part** tant que `posthogKey` n'est pas fournie. Retirée au
  prochain majeur.
  
  ### Les réglages qui ne sont pas des préférences
  
  `OPTIONS_VIE_PRIVEE` est figé, en code, et un test vérifie ce qui arrive
  RÉELLEMENT à `init` :
  
  - **`autocapture: false`** — active par défaut chez PostHog, elle enregistre les
    clics AVEC le texte des éléments ; sur un outil de cotation, des libellés de
    diagnostic ;
  - **`disable_session_recording: true`** — le replay filmerait le compte-rendu ;
  - **`capture_pageview: false`** — sinon une vue part au chargement ET à chaque
    changement d'historique ; les apps sont en `HashRouter`, chaque navigation
    serait comptée deux fois. Pendant exact de `send_page_view: false` ;
  - **`cross_subdomain_cookie: false`** — le parc est sous un suffixe public ;
  - **`person_profiles: 'identified_only'`**.
  
  **Rien n'est chargé avant l'accord** : pas un `opt_out_capturing_by_default`,
  qui téléchargerait et évaluerait le script. Le `loader` n'est pas appelé.
  
  ### Ce qui part
  
  `parseGaMeasurementId`, `buildAnalyticsHtmlFragments` et toute l'injection au
  build (déjà dépréciée, utilisée par aucune app), les marqueurs
  `__ANALYTICS_*__`, `dataLayerPush`, `CONSENT_SIGNALS`, et les variables
  `VITE_GA_MEASUREMENT_ID` / `VITE_GTM_CONTAINER_ID`. `posthog-js` entre en pair
  **optionnelle**.
  
  ### La garde e2e, refaite
  
  `playwright-entree` lisait `window.dataLayer`, que PostHog n'alimente pas —
  **neuf applications en dépendent**. GA4 offrait cette couture gratuitement ; il
  a fallu la poser : `window.__DWC_MESURE`, bornée à cinquante entrées, porte ce
  que l'application a DEMANDÉ d'envoyer. Vérifier par le réseau aurait lié la
  garde au format de corps de PostHog, qui est compressé.
  `bloqueGoogle` → **`bloqueMesure`**, `HOTES_GOOGLE` → **`HOTES_MESURE`**.
  
  ### Une régression attrapée par un test
  
  `ANALYTICS_HOSTS.frame` étant devenu vide, `withAnalytics` retirait `'none'`
  **sans rien mettre à la place** : `frame-src` devenait absente, donc
  `default-src` reprenait la main. Activer la mesure **desserrait** la CSP en
  croyant l'étendre. `'none'` ne se retire désormais que s'il est remplacé.

## 5.0.0

### Major Changes

- Tag Manager quitte le socle — il n'a jamais tourné, et il ne le peut plus.
  
  Le module portait un second mode, `gtm` : `gtm.js` au lieu de `gtag/js`, et `dataLayer.push({ event })` au lieu de `gtag('event', …)`. Relevé du 18/09/2026 par l'API Tag Manager : **le compte ne porte plus aucun conteneur**. Les quatre qui existaient — un par dépôt, tous les quatre VIDES, zéro balise, zéro déclencheur, zéro variable — ont été supprimés le 16/09.
  
  Une capacité que rien n'exerce **et que rien ne peut exercer** n'est pas une capacité : c'est l'apparence d'une, avec des tests verts pour la garantir.
  
  **CE QUI DISPARAÎT — c'est un MAJEUR :**
  
  - `parseGtmContainerId`, des **deux** modules qui en portaient une copie (`analytics.js` et `vite-pwa-base.js`) ;
  - l'option `gtmContainerId` — `initAnalytics`, `useConsentChoice`, `ConsentBanner`, `ConsentSettings`, `pwaSeoPlugin` ;
  - le mode `gtm` de l'état, le chargement de `gtm.js` et le `gtm.start` ;
  - les branches `dataLayer` de `trackEvent` et `setUserProperties` ;
  - la moitié GTM de `buildAnalyticsHtmlFragments` et son `<iframe>` `noscript` ;
  - la variable de build `VITE_GTM_CONTAINER_ID`.
  
  **Aucune application du parc n'est cassée** : vérifié, zéro `gtmContainerId` passé nulle part. Le contrat du paquet change quand même, d'où le majeur.
  
  **UNE SIMPLIFICATION QUI VA PLUS LOIN QUE LE RETRAIT.** `trackEvent` testait `state.mode === 'ga4'` avant d'appeler `gtag`. La condition tombe, et le résultat est **plus correct qu'avant** : `gtag()` écrit dans `dataLayer` que le script distant soit là ou non — c'est exactement ce pour quoi la file existe, et les commandes en attente se rejouent à son chargement.
  
  **CE QUI RESTE, DÉLIBÉRÉMENT.** `dataLayerPush` — exportée, désormais sans appelant interne, mais c'est la primitive juste pour écrire un objet dans la couche de données. `ANALYTICS_HOSTS.frame` de `vite-csp` — il n'existait que pour l'`iframe` `noscript`, mais le resserrer change la CSP de toutes les applications consommatrices : c'est une décision à prendre pour elle-même. `litVuesDePage` de `playwright-entree` continue de lire les deux formes de `dataLayer` : c'est un LECTEUR de page arbitraire, pas un producteur.
  
  La décision, avec la condition précise du retour de GTM, est écrite dans `pwa-starter-kit/docs/adr/0011-mesure-audience.md`.
  
  **Documentation remise d'aplomb au passage.** `PARAMETRAGE.md` affirmait « une propriété GA4 par application, donc un `G-…` par dépôt » et « si les deux sont posées, seul GTM est chargé ». Les deux sont désormais faux.

### Minor Changes

- `app_name` sur chaque événement, déduit du chemin de base — la maille application dans une propriété commune.
  
  Les sites du parc partagent désormais **une seule propriété GA4** (ADR 0011 du squelette) : sans rien pour les distinguer dedans, le total serait lisible et le détail ne le serait plus.
  
  `trackEvent` joint donc `app_name` à **chaque** événement, vue de page comprise. Une dimension personnalisée de GA4 est à portée ÉVÉNEMENT : elle ne se remplit que par un paramètre d'événement, la poser une fois sur la configuration ne suffirait pas.
  
  **PAS `page_path`.** Au-delà d'environ 500 lignes, les rapports standard rangent le reste dans « (other) » ; vingt applications aux chemins distincts y arrivent, et la ventilation devient trouée sans prévenir. `app_name` a autant de valeurs qu'il y a d'applications.
  
  **AUCUNE CONFIGURATION PAR APPLICATION.** La valeur se déduit du chemin de base — `/mister-cim10/` → `mister-cim10`. Chaque app est construite avec `base: '/<dépôt>/'`, et `envoieVue` s'en servait déjà pour reconstruire `page_location`. Une application de plus arrive donc instrumentée sans que personne y pense.
  
  `appName` reste passable explicitement, jusqu'à `ConsentBanner` : une application servie à la racine n'a rien à déduire, elle se nomme. Sans nom déductible, la clé est **absente** plutôt que vide — `app_name: ''` créerait une ligne « (not set) » qu'on croirait significative. Et l'appelant garde le dernier mot : s'il nomme lui-même l'application, c'est qu'il sait quelque chose de plus.
  
  Cinq tests : la déduction (avec et sans barre finale, sur un sous-chemin, `null` à la racine), `app_name` sur chaque événement, la priorité laissée à l'appelant, et l'absence de clé vide.

## 4.21.3

### Patch Changes

- 45591c6: `initAnalytics` POSE `cookie_domain` au lieu de laisser gtag le deviner — le parc est servi sous un suffixe public.
  
  Les vingt sites vivent sous `mister-guiiug.github.io`, et **`github.io` est inscrit à la Public Suffix List** : aucun site ne peut y poser de cookie. C'est la règle qui empêche un `mechant.github.io` d'écrire un cookie que tous les autres liraient.
  
  Or le défaut de gtag est `cookie_domain: 'auto'`, qui commence par viser le domaine enregistrable — donc `github.io`. Firefox l'annonce au visiteur, à chaque chargement, dans sa console :
  
  ```
  Le cookie « _ga_XXXXXXXX » a été rejeté car le domaine est invalide.
  La valeur de l'attribut « expires » pour le cookie « _ga_XXXXXXXX » a été écrasée.
  Le cookie « _ga » a été rejeté car le domaine est invalide.
  ```
  
  Signalé sur `mister-puzzle` « et d'autres » — et pour cause : la ligne fautive est dans le socle, donc dans les dix-neuf apps qui mesurent.
  
  **Mesuré dans un navigateur, sur la production**, avant d'écrire une ligne :
  
  | `domain=`                 | résultat |
  | ------------------------- | -------- |
  | `.github.io`              | refusé   |
  | `github.io`               | refusé   |
  | `mister-guiiug.github.io` | accepté  |
  | _(aucun)_                 | accepté  |
  
  **ON NE DEVINE PAS UN SUFFIXE PUBLIC EN LISANT UNE CHAÎNE.** La liste ne se calcule pas : `github.io` en est un, `exemple.com` non, `co.uk` aussi. `domaineDeCookie()` le **mesure** donc — un cookie jetable par candidat, du plus large au plus étroit, et le premier qui tient gagne. Elle ne laisse rien derrière elle, et rend `'none'` quand rien n'est acceptable plutôt que d'inventer une valeur.
  
  La sonde restera juste le jour où le parc passera sur un domaine à lui : elle rendra ce domaine-là, et les sous-domaines continueront de partager l'identifiant de client. C'est la raison de ne pas coder `'none'` en dur.
  
  `domaineDeCookie` est exportée pour être éprouvée : sept tests, dont un qui vérifie que la valeur arrive bien dans la commande `config` poussée — une sonde juste dont le résultat n'atteindrait pas gtag ne servirait à rien. Vérifié à la main que ce test tombe sans le correctif.

## 4.21.2

### Patch Changes

- 6553918: `vitest-setup` rétablit `URL.createObjectURL`, que le couple Vitest 5 / jsdom 30.1 a cassée.
  
  **jsdom n'a jamais implémenté cette API.** C'est Vitest qui la fournit dans son environnement jsdom, et pour retrouver l'objet d'implémentation d'un Blob il prend **le premier symbole propre** de l'instance — sa propre source commente ce passage par « this is cursed » :
  
  ```js
  const implSymbol = Object.getOwnPropertySymbols(
    Object.getOwnPropertyDescriptors(new window.Blob())
  )[0];
  ```
  
  jsdom 30.0.1 exposait un `Symbol(impl)`. **jsdom 30.1.0 n'en expose plus aucun** : `implSymbol` vaut `undefined`, `blob[undefined]` aussi, et l'appel lève `Cannot read properties of undefined (reading '_buffer')`. Aucune version de Vitest publiée ne corrige cela à ce jour (5.0.1 est la dernière).
  
  Tout test qui passe par `downloadBlob`, `downloadJson`, `downloadCsv` ou `downloadPdf` du socle tombe donc dès que jsdom 30.1 est installé — **avec une pile qui accuse le socle**, alors que le défaut est dans le harnais. Isolé à la seule variable le 18/09/2026 sur `miss-uwh` : jsdom 30.0.1 vert, 30.1.0 rouge, tout le reste égal. Un seul dépôt du parc y touchait ce jour-là ; les dix-neuf autres attendaient leur tour — exactement la forme du trou `AnimationEvent` de jsdom 30.
  
  **La garde SONDE plutôt que d'écraser.** Elle appelle `createObjectURL` une fois sur un Blob jetable : si l'appel rend une chaîne, elle ne touche à rien. Le jour où Vitest cessera de chercher un symbole, le correctif s'effacera de lui-même, sans qu'il faille y revenir — c'est aussi pour cela qu'il ne teste pas la seule présence de la méthode, qui est bien là et qui lève.
  
  `urlObjetUtilisable()` et `installeUrlObjet()` sont exportées pour être éprouvées : le socle n'a ni Vitest ni jsdom 30.1 en dépendance, et le test simule donc l'OBSERVABLE — une `createObjectURL` qui lève — qui est précisément ce que la garde sonde. Vérifié à la main que le test tombe sans le correctif, sur la même erreur qu'en production.

## 4.21.1

### Patch Changes

- `playwright-entree` : le motif d'hôtes Google est ANCRÉ.
  
  CodeQL a refusé `/googletagmanager\.com|google-analytics\.com/` — sans ancre, il reconnaît aussi `https://evil-googletagmanager.com.attaquant.net/…`.
  
  La conséquence serait bénigne ici, la garde ne faisant que BLOQUER : au pire elle bloquerait trop. Mais une regex d'URL non ancrée est un défaut qui se recopie, et il ne sera pas bénin au prochain endroit. Le motif est désormais ancré sur le schéma, l'hôte entier et la barre qui le termine, et **exporté pour être éprouvé** : sept URL, trois qui doivent être reconnues — dont `region1.google-analytics.com`, l'hôte réel de la collecte GA4 — et quatre imitations qui ne doivent pas l'être. Une regex d'URL se vérifie, elle ne se relit pas.
  
  La 4.21.0 n'a jamais été publiée : son contenu est vrai, il est livré par celle-ci.

## 4.21.0

### Minor Changes

- `playwright-entree` — la garde de l'écran d'entrée. Elle teste une PLACE, pas un composant.
  
  **TROIS FOIS EN UN MOIS, le même défaut, et trois fois trouvé en production.** Une pièce à effet de bord montée derrière la porte de l'app :
  
  1. `UpdatePrompt` — donc `registerSW` — dans le gabarit d'écran : **aucun service worker** ne s'enregistrait tant que l'accueil n'était pas franchi, donc rien n'était mis en cache et l'app n'existait pas hors ligne.
  2. `ConsentBanner` derrière la porte : **quatre apps ne posaient jamais la question** du consentement.
  3. `usePageViews` derrière la porte : **trois apps n'envoyaient aucune vue de page**, même après le correctif de la 4.20.0 — il rejoue une vue *tentée*, et aucune ne l'était.
  
  À chaque fois le composant est bien écrit, les tests unitaires passent, la CI est verte. Le défaut n'est pas dans le code, il est dans l'endroit où il est monté — et seul un chargement RÉEL, en état « pas encore entré », le voit. Aucun test ne gardait cette propriété nulle part.
  
  ```ts
  import { expectEcranEntreeCable } from '@mister-guiiug/dev-pwa-config/playwright-entree';
  
  test('@critical l’écran d’entrée est câblé', async ({ page }) => {
    await expectEcranEntreeCable(page, expect, { url: '/mon-app/' });
  });
  ```
  
  Trois vérifications sur l'écran d'entrée : la question du consentement est posée, une vue de page part après l'accord, un service worker s'enregistre. Les messages d'échec nomment la cause et le remède plutôt que de rendre `0 !== 1`.
  
  **Le build e2e doit porter un identifiant de mesure factice** (`VITE_GA_MEASUREMENT_ID=G-E2E0000000`) : sans lui `ConsentBanner` ne rend rien et les deux premières vérifications n'ont pas d'objet. Le trafic vers Google est intercepté par la garde — rien ne sort, aucune propriété réelle n'est touchée — et elle lit `dataLayer`, que `gtag` remplit avant tout appel réseau. `{ consentement: false }` ne garde que le service worker ; demander la vue de page sans le consentement **lève**, parce que rien ne part avant l'accord et que la vérification passerait toujours.
  
  **Éprouvée sur une app réelle avant d'être publiée, et elle a servi tout de suite** : posée sur `miss-uwh`, elle a échoué alors que l'app venait d'être corrigée. Cette app a DEUX portes — connexion et onboarding — et le correctif n'en couvrait qu'une. Le remède qui tient : faire **déclarer sa vue par l'écran** plutôt que de recopier au-dessus de la porte une condition qui devrait suivre chaque porte.
  
  Le socle n'ayant pas Playwright, les parties pures sont couvertes ici par une fausse page (les deux formes de `dataLayer`, l'ordre des appels, le refus des options contradictoires) ; le reste l'est dans l'app.

## 4.20.0

### Minor Changes

- ae62853: `react/privacy-notice` — le panneau qui dit au visiteur ce que la mesure d'audience fait. Et `ConsentBanner` gagne une prop `policy` pour le déplier sur place.
  
  **Le relevé qui l'a fait naître, 16/09/2026.** Dix-huit apps du parc mesurent après consentement. **Aucune ne dit ce qu'elle mesure** : zéro passe `policyHref` au bandeau — les deux occurrences que `git grep` rend sont des commentaires expliquant pourquoi la prop est absente. Le bandeau demandait donc un accord sans qu'aucun texte ne dise à quoi.
  
  **Un panneau, pas une page, et le routage ne laissait pas le choix** : neuf apps en `HashRouter`, sept en `BrowserRouter`, deux en `createBrowserRouter`, et **trois sans aucun routeur** — `miss-dice`, `miss-ticket-pwa`, `mister-puzzle`. Il n'y a pas d'URL à leur donner. `mister-doc`, la seule app qui ait déjà écrit une politique, l'a faite en dialogue pour la même raison.
  
  **Ce qu'il affiche est mesuré, pas supposé** : rien ne part avant le clic, `gtag/js` après, le cookie `_ga`, le choix rangé sous `dwc_consent:/<app>/`, et la conservation — 14 mois, la valeur posée le même jour sur les vingt propriétés GA4 du compte, et relue une par une. `retentionMonths` reste une prop : une app restée au défaut de GA4 doit pouvoir dire « 2 » plutôt que mentir.
  
  **Deux mentions n'appartiennent pas au socle** : le responsable du traitement et l'adresse où exercer ses droits. Sans elles, le panneau affiche `[À compléter]` **à l'écran** plutôt que de se taire — l'idiome d'`exploitant.ts` de `mister-doc`. Les inventer publierait une information juridique fausse, ce qui est pire que de ne rien publier. Le marqueur est traduit dans les sept langues, et `MARQUEUR_MOTIF` les couvre toutes : un test refuse qu'une locale s'ajoute sans y être inscrite.
  
  **Il n'ajoute aucune décision.** Le choix se fait au bandeau et se reprend par `ConsentSettings`, rendu en fin de panneau. Deux surfaces de décision demanderaient d'être tenues à l'équilibre l'une de l'autre — même taille, même contraste, même coût au clic — sous peine de refaire par la mise en page ce que le bandeau évite par construction. Un test compte les boutons, et le repli `policy` est rendu **après** les actions pour ne pas s'interposer entre la question et ses réponses.
  
  Habillé dans `components.css`, contrairement au contrat habituel du paquet : un texte de conformité rendu en `<dl>` nu est illisible, et un texte illisible ne vaut pas information.
- La vue de page d'arrivée n'était jamais envoyée : elle est désormais rejouée à l'accord, et `page_location` porte enfin le chemin de base.
  
  **AUCUNE DES DIX-HUIT APPS NE REMONTAIT QUOI QUE CE SOIT.** Relevé en production le 16/09/2026 sur `mister-molkky` et `miss-uwh` : identifiant présent dans le bundle servi, bannière affichée, choix mémorisé, balise Google chargée, mode consentement passé à `granted` — et **zéro envoi**. La preuve tient en une ligne : rien au chargement, des `page_view` normaux dès qu'une navigation côté client a lieu.
  
  La cause est un ordre, pas un câblage. `initAnalytics` pose délibérément `send_page_view: false` — sain, sinon une PWA à routeur ne compterait que le chargement du document et aucun parcours. La première vue doit donc passer par `usePageViews`. Or le hook retenait le chemin AVANT de savoir si l'envoi avait abouti :
  
  ```js
  previous.current = path;      // retenu d'abord
  trackPageView(path, title);   // ne fait rien sans consentement
  ```
  
  Au montage, le consentement ne peut pas être accordé : **un premier visiteur n'a pas encore cliqué**. L'appel sortait donc à vide, le chemin était marqué « déjà vu », et rien ne le redéclenchait. Une visite d'un seul écran — la majorité sur ces applications — ne produisait aucune donnée. Le défaut est indépendant de l'ordre des composants : pour un nouveau visiteur, l'accord suit toujours le montage.
  
  **Le rejeu vit dans `setAnalyticsConsent`**, seul endroit qui sait que l'accord vient d'arriver ; le hook, lui, ne se réveille qu'au changement de chemin. Une seule vue est mise de côté — celle de l'écran où la question est posée — et un refus la jette : elle partirait sinon à un accord ultérieur, pour un écran quitté depuis longtemps. `usePageViews` ne retient plus le chemin que si l'envoi a réussi ; `trackPageView` rendait déjà ce booléen, personne ne le lisait.
  
  **`page_location` PORTE LE CHEMIN DE BASE.** Une app servie sous `/mister-molkky/` enregistrait `https://<compte>.github.io/history` — une URL qui n'existe pas. Les vingt sites partagent l'origine : c'est la même famille de défaut que les clés `localStorage` nues, corrigée en 4.17.1 puis en 4.19.0, sur une troisième valeur. La composition passe par `import.meta.env.BASE_URL`, comme `appScopedKey`.
  
  Aucune app n'a à changer : les deux correctifs sont dans le socle.

## 4.19.0

### Minor Changes

- 77d31d0: Le choix de consentement porte sa date ; le report ne fuit plus d'une app à l'autre, et dure quatre heures par défaut.
  
  **Le report d'une app faisait taire celui des autres.** `snoozeKey` valait `'dwc_sw_update_snoozed_until'`, une clé **nue**. Les vingt sites de la famille partagent l'origine `<compte>.github.io` : reporter sur `mister-puzzle` — qui reporte 24 h — silenciait donc aussi `miss-supaboss`, `miss-supatool` et `mister-family-map`, les trois autres apps à report du parc. Aucune des quatre ne passe de `snoozeKey` : elles lisaient toutes celle-là. C'est le **même défaut** que celui du consentement, corrigé en 4.17.1 sur l'autre clé, et il a survécu sur celle-ci faute d'avoir cherché ses semblables. Le calcul vit désormais dans `storage.appScopedKey`, et les deux l'appellent.
  
  Aucune reprise de l'ancienne clé, délibérément : la valeur qui s'y trouve peut être le report d'une **autre** app, et la recopier perpétuerait la fuite qu'on ferme. Au pire un report en cours est oublié une fois.
  
  **`snoozeHours` vaut 4 par défaut, et plus 0.** À zéro, le second bouton n'écarte que pour la session : le bandeau revient au rechargement suivant. Seize apps sur vingt étaient dans ce cas faute d'avoir écrit la prop — aucune ne l'avait choisi, et le libellé « Plus tard » promettait pourtant une durée. Quatre heures est la plus courte des quatre valeurs déjà en service. `snoozeHours={0}` reste disponible. La valeur vit dans une constante unique : le hook, le fournisseur, le bandeau autonome et le bandeau portaient chacun leur `= 0`, et le libellé se calcule dans le dernier tandis que le report s'applique dans le premier.
  
  **Le choix de consentement porte sa date, et sa version de finalités.** Le stockage ne contenait que `granted` ou `denied` : un accord de 2026 valait indéfiniment, et si une finalité s'ajoutait, rien ne permettait de reposer la question. Trois formes se lisent — `choix`, `choix;date`, `choix;date;version` — et la première est l'ancienne : un choix mémorisé avant cette version reste valide.
  
  Treize mois par défaut (`maxAgeDays`), la durée de vie maximale admise pour un traceur ; le refus expire au même âge, jamais avant. Un choix **sans date** n'est pas périmé : il est **re-daté d'aujourd'hui**, pour que l'horloge parte de la montée et non du néant — sinon le bandeau reparaîtrait chez tout le monde le même jour, pour une raison que l'utilisateur n'a pas vécue. Un accord périmé ne rejoue **pas** le tag : c'est toute la différence entre dater un choix et le faire compter.
- 3d3ae4e: `ConsentSettings` : le bouton qui rappelle le bandeau, pour revenir sur son choix.
  
  **Le relevé qui l'a fait naître.** Le 16/09/2026, sur les vingt et une apps du parc : dix-neuf montent `ConsentBanner`, et **zéro** référence `reset`, `clearConsentChoice` ou `useConsentChoice`. Un visiteur qui avait accepté — ou refusé — ne pouvait plus jamais changer d'avis, par aucun chemin. Les pièces existaient depuis la 4.17.0 et n'étaient branchées nulle part.
  
  L'article 7.3 du RGPD demande que le retrait soit **aussi simple que l'accord**. Ici il était impossible : ce n'est pas un défaut d'ergonomie, c'en est un de conformité.
  
  **Un bouton qui rappelle le bandeau, et pas un interrupteur.** Un interrupteur dans un pied de page serait une seconde surface de décision, à tenir à l'équilibre du bandeau — même taille, même contraste, même coût au clic — sous peine de refaire par la mise en page ce que le bandeau évite par construction. Rappeler le bandeau garantit l'égalité sans avoir à la maintenir : c'est le même écran qui repose la question.
  
  **`reset()` refuse avant d'oublier — changement de comportement.** Il se contentait d'oublier le choix, ce qui laissait la mesure active pendant toute la session : l'utilisateur avait demandé à revoir sa décision, le stockage ne disait plus rien, et Google continuait de recevoir. Zéro app du parc l'appelait, donc aucune ne change de comportement.
  
  **Les instances du hook se synchronisent.** `useConsentChoice` tient son choix dans un `useState` local : le bandeau et le réglage sont deux instances. Sans registre d'abonnés, cliquer « Modifier mon choix » vidait le stockage et le bandeau ne revenait pas — le bouton n'aurait rien fait de visible. La diffusion porte la **clé** et non la portée, pour que deux apps qui cloisonnent leur consentement ne s'entendent pas l'une l'autre.
  
  Le pied de page n'est **pas** touché : `AppFooter` a déjà `links` et `after`, et y importer `ConsentSettings` aurait tiré `analytics.js` dans le bundle des vingt apps, y compris celles sans mesure.
  
  Au passage, `consent-banner.d.ts` déclare enfin `scope` et `consentKey`, absents des types depuis leur arrivée en 4.17.1.
- ffbf8cf: `pwa-doctor` attrape la barre basse collée par le CSS de l'app sans `placement="fixed"` — nouveau contrôle `bottom-nav-muette`, au niveau **défaut**.
  
  `BottomNav` n'émet `data-placement="fixed"` que si l'app passe la prop. Or tout le dégagement du socle est gardé là-dessus : `--_dwc-bottom-clearance` et la position du bandeau de mise à jour vivent sous `:root:has([data-dwc='bottom-nav'][data-placement='fixed'])`. Une app qui colle sa barre dans **sa** feuille de style obtient donc une barre fixe et un dégagement **nul** : toutes les surfaces flottantes passent dessous.
  
  Mesuré en production sur `mister-cim10` le 16/09/2026, en 375 × 812 : barre fixe de 56 px, `--_dwc-bottom-clearance` à `max(0px, 0px)`, bandeau de consentement recouvert et 79 px sous la ligne de flottaison. Même défaut sur `miss-contraction`, signalé par le propriétaire — un bouton « Mettre à jour » qu'aucun clic n'atteignait. Ce sont les deux seules apps du parc dans ce cas, et le contrôle les nomme toutes les deux.
  
  Une garde CSS ne peut pas lire une position calculée. Ce contrôle le peut, parce qu'il lit les deux sources à la fois : c'est pourquoi `contexteDepot` collecte désormais aussi les feuilles de style de `src/` (`ctx.styles`, `ctx.cssText`).
  
  **`sticky` n'est pas visé, et c'est délibéré.** Une barre collante reste dans le flux : elle réserve sa propre hauteur, et le dégagement du socle la compterait une seconde fois. `miss-genius` est dans ce cas ; la première écriture du contrôle le flaguait à tort, et lui conseiller `placement="fixed"` aurait changé sa mise en page au lieu de la réparer.
- 23846df: `placement="fixed"` sur `UpdatePromptBanner` et `ConsentBanner` : la place, enfin demandable.
  
  **Le bandeau de mise à jour.** Le socle le plaçait déjà, mais seulement sous `:root:has([data-dwc='bottom-nav'][data-placement='fixed'])` : il fallait une barre basse, du socle, **et** déclarée. Relevé du 16/09/2026 : cinq apps sur vingt remplissaient cette condition. Les autres recevaient une boîte habillée **posée dans le flux**, en fin de document — et six ont réécrit le placement à la main (miss-badminton, miss-carbook, miss-contraction, miss-dice sous un `className`, mister-miss-koh, mister-molkky), avec des `z-index` allant de 25 à 9999.
  
  **Le bandeau de consentement n'avait, lui, aucune position du tout.** `position: static`, donc en fin de flux, là où les apps le montent — c'est-à-dire sous le pied de page. Mesuré en production sur `mister-cim10`, en 375 × 812 : boîte de 753 à 891 px pour une fenêtre de 812, recouverte par la barre basse dont le bord haut est à 756. Le bandeau qui **demande** le consentement était sous la ligne de flottaison et derrière la navigation.
  
  La prop dit la même chose que celle de `BottomNav`, et le même mot. Elle ne dépend d'aucune barre — c'était tout le problème — mais elle en tient compte s'il y en a une, le plancher venant de `--_dwc-bottom-clearance`.
  
  **Pas de mode « en haut », et c'est le corpus qui l'a tranché** : les six placements maison relevés collent le bandeau en bas, sans exception. Seul `miss-dice` place son bandeau de consentement en haut, dans sa propre feuille — son CSS n'étant pas « layered », il garde la main.
  
  **La question passe devant.** Les deux bandeaux visent le même bas d'écran. Un empilement demanderait la hauteur de celui du dessous, que CSS ne connaît pas : tout décalage serait un nombre magique, faux dès que le message passe à la ligne. La précédence, elle, est exacte, et c'est déjà l'idiome du composant — `update-prompt-banner.js` fait taire le « prêt hors ligne » dès qu'une version attend. Même raisonnement d'un cran au-dessus : le consentement est transient par construction, le bandeau de mise à jour revient à la vérification suivante.
  
  **`box-sizing: border-box` sur les surfaces flottantes.** Le socle ne posait aucun `box-sizing`, comptant sur le préréglage de l'app. Sur une page qui n'en a pas, `width` s'ajoute au `padding`, les trois côtés posés se sur-contraignent, `margin-inline: auto` rend un `-10px` et le bandeau sort de l'écran — mesuré sur un banc d'essai sans préréglage. Sous un préréglage, la ligne ne change rien.

### Patch Changes

- 767a389: `bottom-nav-muette` ne se déclenche que si l'app charge la feuille du socle.
  
  Première écriture du contrôle, quelques heures plus tôt : il flaguait `miss-contraction`, qui n'importe **aucune** feuille du socle. Là-bas il n'y a pas de dégagement à zéro — il n'y a pas de dégagement du tout. L'app place sa barre et ses bandeaux elle-même, de bout en bout, et `placement="fixed"` n'y aurait rien réparé : il aurait posé l'attribut sans qu'aucune règle ne le lise.
  
  Un contrôle dont le conseil ne s'applique pas est pire qu'un contrôle absent : il fait écrire une prop pour éteindre un voyant.
  
  La condition est désormais celle qui rend le défaut réel — `components.css` ou `components/bottom-nav.css` importé, puisque c'est ce morceau qui porte `--_dwc-bottom-clearance`. Sur les dix-neuf apps du parc, le contrôle ne nomme plus que `mister-cim10`, où il est exact et mesuré.
  
  Les cinq cas de silence du test portent tous la feuille du socle désormais : sans elle, ils passaient pour la mauvaise raison.

## 4.18.0

### Minor Changes

- **`pwa-bundle-budget` : une troisième borne, `preloadGzipKb`.**
  
  Les deux bornes existantes sont aveugles au chemin critique. `totalGzipKb`
  additionne TOUS les morceaux, asynchrones compris : sortir 150 kB du chemin
  critique ne le fait pas bouger d'un octet, et les y remettre non plus.
  `mainChunkKb` ne voit que le chunk principal — `vendor` peut doubler à côté.
  
  Mesuré sur `miss-uwh`, avec `@sentry/react` installé et le même code :
  
  | | total gzip | préchargé |
  | --- | --- | --- |
  | Sentry dans `vendor` (préchargé) | 444,3 kB | 381,9 kB |
  | Sentry dans son propre morceau | 444,2 kB | 227,2 kB |
  
  Un dixième de kilo-octet d'écart sur la borne qui existait, 154,7 kB sur celle
  qui manquait. C'est ainsi que le `manualChunks` de deux apps du parc a pu
  renvoyer Sentry vers `vendor` — défaisant l'`import()` paresseux de
  `react/observability` — sans qu'aucune garde ne s'en aperçoive.
  
  `preloadGzipKb` mesure ce que `dist/index.html` référence : scripts,
  `modulepreload` et feuilles de style. **CSS compris**, et c'est voulu — une
  feuille bloque le rendu autant qu'un script. Cette borne n'est donc pas
  comparable à `totalGzipKb`, qui ne compte que le JS.
  
  Deux décisions de conception :
  
  - **Une référence introuvable FAIT ÉCHOUER**, elle ne compte pas zéro. Sans ce
    refus, un changement de chemin de base ferait tomber la mesure à presque rien
    et la borne passerait au vert en annonçant l'inverse du vrai.
  - **Le document n'est lu que si la borne est écrite.** Le chercher pour ne rien
    en faire coûterait un gzip par fichier, et ferait échouer les paquets dont le
    build n'émet pas d'`index.html`.
  
  `bundleBudget.html` vise un autre document ; `--preload-gzip-kb` et `--html`
  servent à l'essai. Le cliquet (`--ratchet`) resserre cette borne comme les
  autres. Aucune borne existante ne change de comportement, et un budget qui n'en
  déclare aucune le dit toujours.

## 4.17.2

### Patch Changes

- db3c27a: Le gabarit `templates/index.html` ne porte plus les marqueurs `__ANALYTICS_HEAD__` / `__ANALYTICS_BODY__`, et `buildAnalyticsHtmlFragments` est marquée obsolète.
  
  Ces marqueurs étaient remplacés à la build par le tag de Google dès qu'un identifiant était posé. Le tag partait alors au **chargement de la page**, avant tout accord — précédé d'un `consent default` tout refusé, donc sans collecte, mais chargé quand même. Les vingt et une apps du parc les ont retirés en septembre 2026 au profit de `react/consent-banner`, qui n'injecte rien avant un accord explicite. Les laisser dans le gabarit faisait naître chaque app neuve avec la voie qu'on venait de fermer.
  
  Le socle portait deux réponses à une même question. Il n'en propose plus qu'une.
  
  Rien ne casse : `buildAnalyticsHtmlFragments` et les options `gtmContainerId` / `gaMeasurementId` de `pwaSeoPlugin` restent exportées et fonctionnelles — les retirer serait un majeur. Elles portent désormais un `@deprecated` qui dit pourquoi, et vers quoi aller.

## 4.17.1

### Patch Changes

- **Le consentement est désormais cloisonné par application.**
  
  `localStorage` est cloisonné par ORIGINE. Les vingt sites de la famille sont
  servis sous `https://<compte>.github.io/<dépôt>/` : une seule origine pour tous.
  La clé `dwc_consent`, écrite nue, y était donc COMMUNE aux vingt.
  
  Mesuré en production le 15/09/2026, dans un navigateur : après avoir accepté sur
  `mister-cim10`, l'ouverture de `miss-contraction` ne montrait **aucun bandeau**
  et chargeait son propre tag d'emblée — `consentLu: "granted"`, `scriptsGoogle:
  ["…/gtag/js?id=G-B44CK4VR08"]`. Un accord donné à un service en valait dix-neuf
  autres, ce que le RGPD n'admet pas. Le défaut allait s'aggraver : avec dix-sept
  identifiants de plus à poser, un seul clic aurait activé tout le parc.
  
  La clé porte maintenant le chemin de base de l'app — `dwc_consent:/miss-uwh/`.
  Rien à changer côté application : `import.meta.env.BASE_URL` vaut `/<dépôt>/`
  dans chaque build, et `/` en développement, où le cloisonnement vient déjà du
  port. Vérifié dans un build réel avant d'écrire une ligne : Vite remplace bien
  la valeur À L'INTÉRIEUR du code du socle livré depuis `node_modules`, forme
  optionnelle comprise — sans quoi le correctif serait retombé sur la clé nue sans
  le moindre signe.
  
  `consentKey()` est exportée, et une prop `scope` permet une portée explicite :
  c'est ce qui rend le comportement testable, et ce qui laisse deux applications
  partager délibérément un choix si elles le décident un jour.
  
  **Effet de bord assumé** : les choix déjà mémorisés sous la clé nue ne sont pas
  migrés. Les visiteurs des deux applications qui mesuraient reverront la
  question — une fois, et pour la bonne application cette fois.
  
  `readConsentChoice`, `writeConsentChoice` et `clearConsentChoice` acceptent la
  portée en argument optionnel : aucune signature existante ne change.

## 4.17.0

### Minor Changes

- 4e3ca2d: **`react/consent-banner` : la pièce qui DEMANDE le consentement.**
  
  `analytics.js` sait honorer un accord depuis sa promotion — l'état par défaut y
  est `denied`, et le tag Google n'est pas injecté tant que rien n'est accordé.
  Mais rien, nulle part, ne posait la question. Relevé sur les vingt et une
  applications du parc le 15/09/2026 : **zéro** appelle `initAnalytics`, **zéro**
  appelle `usePageViews`, et `react/` ne contenait aucun composant de
  consentement. Le garde-fou était écrit, la porte n'avait pas de sonnette.
  
  `ConsentBanner` se monte en une ligne et se charge du reste : il appelle
  `initAnalytics` si l'application ne l'a pas fait, rejoue le choix mémorisé, et
  ne pose la question que s'il n'y en a pas.
  
  ```tsx
  <ConsentBanner
    gaMeasurementId={import.meta.env.VITE_GA_MEASUREMENT_ID}
    policyHref="/confidentialite"
  />
  ```
  
  **Quatre décisions, et aucune n'est cosmétique.**
  
  **Sans identifiant, pas de bandeau.** Dix des vingt et une apps partiront sans
  `VITE_GA_MEASUREMENT_ID` : leur faire poser la question serait du bruit, et un
  bruit qui use le consentement des suivantes.
  
  **Le choix est relu au montage.** C'est le piège que ce module referme :
  `initAnalytics` repart TOUJOURS de `denied`, donc sans rejeu explicite, un
  visiteur qui a accepté hier ne serait plus mesuré aujourd'hui — et rien ne le
  signalerait. Le test qui le couvre est le seul de la suite à rougir quand on
  retire ce rejeu, contre-épreuve à l'appui.
  
  **Refuser coûte un clic, comme accepter.** Les deux boutons sont dans le même
  conteneur, sans écran intermédiaire — un test l'éprouve par
  `refuser.parentElement === accepter.parentElement`, ce qui interdit le « gérer
  mes préférences » qui rendrait le refus plus coûteux.
  
  **Le refus est mémorisé.** Un refus qu'on redemande à chaque visite n'est pas un
  refus. `clearConsentChoice` existe pour le lien « modifier mon choix » d'une
  page de confidentialité.
  
  Le bandeau est une `region`, pas une boîte modale : il ne piège pas le focus et
  n'interrompt pas la lecture. Obtenir un consentement en bloquant l'application
  est précisément la figure que le RGPD appelle un « dark pattern ».
  
  Non stylé — cibler `[data-dwc="consent-banner"]`. Libellés en sept langues.
  
  `PARAMETRAGE.md` gagne au passage la section **D bis** : `VITE_GA_MEASUREMENT_ID`
  et `VITE_GTM_CONTAINER_ID` n'y figuraient pas, ce qui explique une partie de
  l'adoption nulle — le module existait, la marche à suivre pour l'alimenter
  n'était écrite nulle part d'opérationnel. Une propriété par site, jamais
  partagée : c'est ce qui rend le suivi indépendant.

## 4.16.1

### Patch Changes

- 19f9276: **`/qr` retrouve les défauts de `qrcode` : marge 4 modules, correction `'M'`.**
  
  La 4.16.0 promettait de garder « le vocabulaire d'options de `qrcode` ». Elle a
  gardé les noms, pas les valeurs : une option omise laissait `uqr` appliquer le
  sien — 1 module de marge au lieu de 4, correction `'L'` au lieu de `'M'`. Le
  vocabulaire commun masquait l'écart, qui ne se découvre qu'au lecteur qui
  peine à scanner.
  
  Quatre modules parce que la « quiet zone » d'ISO 18004 les demande : c'est elle
  qui permet au lecteur de trouver les bords du code, et sur un fond chargé un
  seul module n'y suffit pas.
  
  **Ce qui change chez les consommateurs.** Un seul des quatre appelants du parc
  omettait une de ces options : `mister-molkky` laissait la correction au défaut
  et produisait donc du `'L'` depuis la 4.16.0. Son QR revient en `'M'` — même
  taille de code pour son URL, 34 % des modules redessinés, et 15 % de perte
  tolérée au lieu de 7. Les trois autres fixent les deux options et ne bougent
  pas.
  
  `margin: 0` reste une valeur et non une absence : c'est `??` et non `||` qui
  pose le défaut, sinon le zéro explicite de `miss-ticket-pwa` et de
  `mister-qowa` gagnerait une marge que personne n'a demandée. Un test le tient.
- e096396: **`qr.d.ts` décrivait encore `qrcode` et une data-URL PNG.**
  
  La 4.16.0 a fait passer `/qr` sur `uqr` et changé le rendu de `qrToDataUrl`
  de PNG en SVG. Le fichier de types, lui, est resté en arrière : il annonçait
  des options « passées telles quelles à `qrcode` », une data-URL PNG, et une
  peer `qrcode` dont l'absence lèverait. C'est précisément ce qu'un consommateur
  TypeScript lit au survol, donc la seule documentation que beaucoup verront.
  
  Trois corrections, aucune ligne de code exécutée :
  
  - Les types nomment `uqr`, le rendu SVG, et le fait que le vocabulaire
    `qrcode` est **traduit** et non transmis.
  - **Les défauts sont ceux d'`uqr`, et ils diffèrent** : marge de 1 module au
    lieu de 4, correction d'erreur `'L'` au lieu de `'M'`. Mesuré contre le vrai
    `uqr`, pas lu dans sa documentation. Les deux écarts se voient au scanner et
    nulle part ailleurs ; ils sont désormais écrits sur les options concernées.
  - Le commentaire de `qr.js` affirmait que le SVG donnait « une URL plus
    courte ». Mesuré sur trois longueurs d'URL, c'est l'inverse : de 2,4 à 3,2
    fois plus longue. La ligne dit maintenant le vrai, et ce que cela coûte.
  
  L'exemple de `docs/DONNEES.md` passe `margin` et `errorCorrectionLevel`
  explicitement, faute de quoi il enseignait à s'en remettre à des défauts qui
  ont changé.

## 4.16.0

### Minor Changes

- d106369: **L'audit SCA suit `server-dir` : les vingt-cinq alertes restantes du parc
  étaient TOUTES dans un second manifeste, aucune à la racine.**
  
  Les alertes Dependabot ont été activées sur les vingt-huit dépôts le
  13/09/2026 — 135 alertes, dont 70 `high`. Le lot facile vidé, voici ce qui
  restait au 14/09, et où :
  
  | Manifeste                | Alertes | Portée                                                | `server-dir` déclaré ? |
  | ------------------------ | ------: | ----------------------------------------------------- | ---------------------- |
  | `mister-puzzle/server/`  |   **9** | **toutes `runtime`** — socket.io, ws, qs, body-parser | **oui** (`server`)     |
  | `miss-genius/worker/`    |  **15** | undici, sharp, ws, esbuild                            | non (`worker/`)        |
  | `miss-supatool/proxy/`   |   **1** | sharp                                                 | non (`proxy/`)         |
  | Racine de ces trois apps |   **0** | —                                                     | —                      |
  
  `npm audit --omit=dev` à la racine rendait « 0 vulnérabilité » dans les trois
  cas, **et c'était exact** : aucune de ces dépendances n'y figure. L'étape
  d'audit, elle, ne s'exécutait qu'à la racine.
  
  Le cas de `mister-puzzle` dit tout : le dépôt déclare `server-dir: server`
  depuis toujours, et le réutilisable s'en sert pour y lancer `npm ci` et
  `tsc --noEmit`. Il savait donc exactement où était le backend — il l'y
  type-vérifiait, il ne l'y auditait pas. Neuf avis, tous sur du code qui tourne
  en production.
  
  **Ce qui change.** Quand `server-dir` est renseignée et qu'un `package.json`
  s'y trouve, l'audit y est rejoué, dans une étape au nom distinct :
  `Audit dependencies (SCA — server)`. Deux étapes plutôt qu'une boucle, pour la
  raison qui a déjà décidé du couple `Test` / `Test (couverture et seuils)` : le
  journal doit dire lequel des deux manifestes a parlé, sans qu'il faille le
  déduire d'un `if` caché.
  
  Elle tombe **avant** `Server — install & type-check`, parce que `npm audit` lit
  le **lockfile** et n'a besoin d'aucune installation — mesuré : un dossier qui
  n'a que `package.json` + `package-lock.json`, sans `node_modules`, rend le
  rapport complet, et `--omit=dev` y filtre correctement les dépendances de
  développement.
  
  **`server-dir` sans lockfile : l'étape échoue, en le disant.** Trois raisons,
  dans cet ordre :
  
  1. **Ce n'est pas un rouge neuf.** L'étape `Server — install & type-check` fait
     `npm ci`, qui refuse déjà ce cas (`EUSAGE`). Un `server-dir` sans lockfile a
     donc toujours eu une CI rouge ; la garde ne fait que le dire plus tôt, et en
     français, au lieu du `ENOLOCK` de npm — « This command requires an existing
     lockfile » — au milieu d'un job.
  2. **Fabriquer un lockfile à la volée serait pire que de ne rien faire.** Un
     `npm install --package-lock-only` auditerait les versions résolues **du
     jour**, pas celles que le dépôt livre : un vert qui ne parle pas de ce qui
     est déployé.
  3. **Sauter en silence reproduirait la panne qu'on répare.** C'est déjà la
     règle de `run-coverage`, qui refuse de démarrer sans son script plutôt que
     de retomber sur `npm run test`.
  
  Aucun dépôt n'est concerné aujourd'hui : `mister-puzzle/server` porte son
  lockfile. Les deux sous-projets du parc qui n'en ont pas — `miss-supaboss/proxy`
  et `mister-tv-webos/companion` — ne déclarent pas `server-dir`.
  
  **Ce que ce correctif NE couvre PAS.** Six dépôts du parc portent un second
  manifeste ; **un seul déclare `server-dir`**. `miss-genius/worker`,
  `miss-supatool/proxy`, `miss-supaboss/proxy`, `mister-doc/e2e` et
  `mister-tv-webos/companion` resteront donc hors de l'audit tant qu'ils ne
  renseignent pas l'entrée. Les vingt-cinq alertes ont été vidées à la main le
  14/09 (`mister-puzzle#63`, `miss-genius#51`, `miss-supatool#31`) : ce qui est
  réparé ici, c'est le fait que **rien n'aurait signalé les suivantes**.
  
  Au passage, `npm-audit-level` part désormais par `env:` au lieu d'être
  interpolée dans la ligne de commande — c'est la règle du dépôt pour toute
  entrée d'appelant (`build-env`, `e2e-*`), et les deux audits s'y tiennent
  maintenant. Comportement inchangé : `--omit=dev`, seuil `high` par défaut.
  
  Cette version existe aussi pour faire avancer l'étiquette mobile `v4` : un
  changement de workflow réutilisable n'atteint aucun des dix-neuf consommateurs
  tant que rien n'est publié.
- 668300c: **Le bandeau de mise à jour dit « Mettre à jour », et son report annonce sa
  durée.**
  
  Le relevé des vingt et une applications du parc donnait trois verbes pour le
  même bouton — « Recharger » dans le socle, « Mettre à jour » dans quatre apps,
  « Actualiser » dans une — et un « Plus tard » qui, selon l'app, écartait pour la
  session ou reportait de 4, 6 ou 24 heures sans le dire. Seul mister-puzzle
  annonçait la durée, en passant son propre libellé.
  
  - `update.update` vaut « Mettre à jour » dans les sept langues. Le titre
    annonce une mise à jour et l'état transitoire en est une ; le bouton nommait
    le mécanisme là où ses deux voisins nomment l'intention.
  - `update.snooze` vaut « Plus tard ({hours} h) » ; le bandeau remplit
    `{hours}` avec `snoozeHours`, dans le libellé du socle comme dans un
    `snoozeLabel` fourni par l'app. Le bouton d'écartement (`snoozeHours` à 0)
    reste « Plus tard ».
  
  Ce que les consommateurs verront : une app qui affiche le texte du socle prend
  le nouveau verbe à sa prochaine montée, et un test qui attend « Recharger »
  attendra « Mettre à jour » (miss-uwh, mister-molkky). Une app qui passe ses
  propres libellés ne change pas.
- ebcdf97: **`/qr` repose sur `uqr` et non plus sur `qrcode` — et `qrToDataUrl` rend un SVG.**
  
  Le relevé des librairies dormantes du 14/09/2026 a sorti quatre paquets QR du parc, pour **deux besoins seulement** :
  
  | Paquet                           | Rôle       | Dernière version | Dernier commit amont  |
  | -------------------------------- | ---------- | ---------------- | --------------------- |
  | `react-qr-reader` `3.0.0-beta-1` | scan       | il y a 1 670 j   | 1 022 j — 149 tickets |
  | `qr-scanner` `1.4.2`             | scan       | 1 391 j          | 897 j                 |
  | `qrcode` `1.5.4`                 | génération | 769 j            | 752 j                 |
  | `qrcode.react` `4.2.0`           | génération | 642 j            | le jour même          |
  
  Le socle avait déjà unifié les deux besoins derrière `/qr` et `/react/use-qr-scanner` — mais sur deux fondations à l'arrêt. Celle de la génération change ici.
  
  **Pourquoi `uqr`.** Sept candidats mesurés, bundle esbuild minifié puis gzippé :
  
  ```
  qrcode  (actuel)  9,5 ko gzip   3 dépendances transitives   à l'arrêt
  uqr               4,1 ko gzip   AUCUNE                      publié il y a 164 j
  @nuintun/qrcode   —             1                           461 ko décompressés
  qrcode-generator  —             0                           dév. sans version, 543 ko
  ```
  
  `uqr` livre aussi ses propres types : `@types/qrcode`, que molkky et qowa déclarent, devient inutile.
  
  **L'API ne change pas.** `qrToDataUrl` et `qrToSvg` gardent leur nom, leur signature et le **vocabulaire d'options de `qrcode`** — `errorCorrectionLevel`, `margin`, `color.dark`, `width`, `scale` — que trois applications emploient déjà. La traduction vers `uqr` se fait dans le module, une fois pour toutes : `ecc` partage le même alphabet `L|M|Q|H`, `border` vaut `margin` (en modules), `blackColor`/`whiteColor` valent `color.dark`/`color.light`. Seul `width` n'a pas d'équivalent — `uqr` raisonne en pixels PAR MODULE — il est donc posé après coup sur la racine du SVG.
  
  **Un seul changement visible : `qrToDataUrl` rend une data-URL SVG, plus PNG.** Les trois appelants la posent dans un `<img src>`, où les deux marchent. Le SVG y est plus net à l'impression comme sur grand écran, et plus léger : 14 587 octets contre 20 421 pour le PNG 512 équivalent en base64. Qui attendrait un PNG binaire — un `fetch` puis `toBlob`, un envoi serveur — doit en tenir compte.
  
  **Vérifié par un aller-retour réel**, et pas seulement contre un faux module : SVG rendu par le vrai `uqr`, rastérisé par `sharp`, relu par `jsQR` — le contenu décodé est identique à celui encodé, y compris aux couleurs de la famille. `errorCorrectionLevel` et `margin` ont été éprouvés par leur effet mesurable sur la taille du QR, pas par la forme de l'appel.
  
  Ce rejeu a d'ailleurs pris un test en défaut : `assert.doesNotMatch(svg, /width=/)` passait au vert quoi qu'il arrive, `uqr` rendant un `<rect width="…">` par module. L'assertion porte maintenant sur la balise racine seule.
  
  **Le scan ne bouge pas.** `BarcodeDetector`, l'API native, est absente de Chrome sous Windows (mesuré) et de Safari ; le ponyfill retomberait sur 1,04 Mo de WebAssembly là où `qr-scanner` pèse ~29 ko. Pour un écran d'un seul dépôt, l'échange serait mauvais. La décision est inscrite dans `react/use-qr-scanner.js` avec son seuil de révision.

## 4.15.1

### Patch Changes

- 8d94a0f: **ESLint ignore `coverage/`.**
  
  `coverage/` est dans le `.gitignore` des dix-neuf dépôts. ESLint ne lit pas
  `.gitignore` : il descend dedans et analyse le rapport engendré par istanbul.
  Ses assets (`block-navigation.js`, `prettify.js`, `sorter.js`, à la racine ET
  sous `lcov-report/`) s'ouvrent chacun par un commentaire `eslint-disable` qui,
  ici, ne désactive rien — aucun bloc `files` de `eslint-base` ne cible le `.js`.
  ESLint les déclare « inutilisés » et rend **six avertissements par dépôt**.
  
  Mesuré le 13/09/2026 sur `mister-molkky`, après `npm run test:coverage` :
  
  ```
  $ npm run lint
  ✖ 26 problems (0 errors, 26 warnings)
    0 errors and 6 warnings potentially fixable with the `--fix` option.
  ```
  
  Vingt de ces vingt-six portent sur `src/react/**` — du vrai code, à corriger.
  Les six autres viennent de `coverage/`, et ce sont exactement les six que
  `--fix` propose de réparer : le lint s'offrait à **réécrire des fichiers
  engendrés**. Le bruit ne fait pas que gêner la lecture, il oriente le geste.
  
  La CI ne le voyait pas et ne le verra pas : dans `pwa-ci.yml`, l'étape `Lint`
  passe avant `Test`, donc le dossier n'existe pas encore sur le runner. Le
  défaut n'apparaît qu'en local, seul endroit où les deux commandes se suivent —
  et il se généralise depuis que le réutilisable sait jouer `run-coverage` : six
  dépôts produisent désormais ce rapport à chaque exécution.
  
  Le motif est **nu** (`coverage`, comme `dist`) : en flat config les ignores
  sont relatifs au dossier de la config, il ne vise donc que la racine. Une app
  dont le domaine métier parlerait de couverture garde `src/.../coverage/`
  analysé — `test/configs.test.mjs` vérifie les deux sens par
  `ESLint.isPathIgnored()`, à travers `eslint-base` **et** `eslint-react` (la
  seule des deux que les apps importent), et refuse un `**/coverage` qui
  déborderait.
  
  Prettier n'a pas besoin de ce correctif : depuis la 3.x son `--ignore-path`
  vaut `.gitignore` **et** `.prettierignore`. Vérifié sur `mister-molkky` avec
  Prettier 3.9.6 — `format:check` est vert, et ne rougit sur les six fichiers
  qu'en forçant `--ignore-path /dev/null`. La ligne `coverage/` déjà présente
  dans les `.gitignore` suffit ; celles qu'on lit dans quelques
  `.prettierignore` sont redondantes, pas nécessaires.

## 4.15.0

### Minor Changes

- c6a6905: **`run-npm-audit` passe à `true` par défaut : le parc n'avait plus aucun canal
  de détection de vulnérabilités.**
  
  Relevé du 13/09/2026, sur les vingt-huit dépôts :
  
  | Canal                                    | Couverture                                                      |
  | ---------------------------------------- | --------------------------------------------------------------- |
  | Alertes de vulnérabilité Dependabot      | **0 / 28**                                                      |
  | Mises à jour de sécurité Dependabot      | **0 / 28**                                                      |
  | `dependabot.yml`                         | **0 / 28** — retirés, « doublon de renovate »                   |
  | Renovate                                 | configuré **27 / 27**, jamais exécuté (`RENOVATE_TOKEN` absent) |
  | Workflow `Security` (npm audit + CodeQL) | **1 / 28** — ce dépôt seul                                      |
  | `run-npm-audit: true`                    | **1 / 20** — `mister-family-map`                                |
  
  Dix-neuf apps sur vingt n'avaient donc **aucun** SCA, et rien pour les
  prévenir par ailleurs. Le socle savait faire la vérification depuis le début ;
  personne ne l'avait allumée.
  
  Ce que ce silence cachait, trouvé en lançant `npm audit` à la main sur les 27
  copies : `miss-supaboss` sert un backend Fastify avec un `@fastify/static`
  visé par quatre avis de sévérité **haute** — traversée de chemin, contournement
  de garde de route, contournement d'autorisation par URL non canonique. C'est le
  service qui garde les PAT chiffrés en AES-GCM. Ni GitHub ni la CI ne l'ont
  jamais signalé.
  
  **Pourquoi ce défaut-ci, quand `run-coverage` reste opt-in.** Le changeset
  précédent posait qu'« un socle ne rend pas rouges les CI qu'il sert », et c'est
  toujours vrai d'un seuil de couverture : c'est un choix éditorial, propre à
  chaque app. Une CVE de sévérité haute en dépendance de production n'en est pas
  un. Et le défaut ne rend rouge que ce qui l'est déjà : **24 des 27 copies
  auditées sont sans `high`/`critical` en production**, et parmi les dix-neuf
  consommateurs du réutilisable, `miss-supaboss` est le seul concerné.
  
  La sortie de secours reste écrite noir sur blanc : une app qui doit tenir le
  temps d'un correctif pose `run-npm-audit: false` **avec sa raison**. Un refus
  inscrit vaut mieux qu'une vérification muette — c'est le même principe que les
  gardes d'adoption.
  
  Le seuil ne bouge pas : `npm-audit-level` reste à `high`, et l'audit ne porte
  que sur `--omit=dev`. La chaîne de développement n'entre pas dans le calcul.
  
  Cette version existe aussi pour faire avancer l'étiquette mobile `v4` : un
  changement de workflow réutilisable n'atteint aucun des dix-neuf consommateurs
  tant que rien n'est publié.
- ba3f6b3: **`pwa-ci.yml` accepte `run-coverage`, et refuse de le faire à moitié.**
  
  Le réutilisable lance `npm run test`, et rien d'autre. Or Vitest ne mesure
  aucune couverture sans `--coverage`, donc n'en compare aucun seuil : un
  `thresholds` inscrit dans `vitest.config.ts` n'était VÉRIFIÉ que si le script
  `test` du dépôt portait lui-même le drapeau. Relevé du 13/09/2026 pendant la
  montée du parc en Vitest 5 : **six dépôts déclaraient des seuils, un seul les
  jouait** (`mister-footcoach`). Les cinq autres écrivaient un script
  `test:coverage` que personne n'appelait — et **trois échouaient à leur propre
  plancher depuis toujours**, sans qu'aucun job ne rougisse. Ce n'est pas une
  dette qu'on oublie de payer : c'est une garantie que rien ne tenait.
  
  `run-coverage: true` joue `npm run test:coverage`. L'entrée est opt-in, comme
  `run-doctor` — un socle ne rend pas rouges les CI qu'il sert — mais elle
  **échoue** quand le script manque, ou quand elle est demandée avec
  `run-tests: false`, au lieu de retomber en silence sur `npm run test` : une
  garde qui se tait reproduirait exactement la panne qu'elle répare. Le journal
  distingue les deux régimes par le nom de l'étape, plutôt que de les cacher
  derrière un `if` de script.
  
  Cette version existe pour que l'étiquette mobile `v4` avance : une correction
  de workflow réutilisable n'atteint aucun des dix-neuf consommateurs tant que
  rien n'est publié. `CONTRIBUTING.md` disait le contraire — « pas de changeset
  pour les workflows » — et c'est corrigé ici.

## 4.14.0

### Minor Changes

- 59ce941: **`UpdatePromptBanner` accepte `checkEvery`.**
  
  La vérification périodique n'existait que sur `AppUpdates`. Or neuf
  applications du parc posent le bandeau seul : elles n'avaient **aucun moyen**
  d'écrire `checkEvery`, et leur bandeau attendait donc un démarrage à froid pour
  apparaître. Sur une PWA installée et laissée ouverte — le cas normal — ce
  démarrage peut ne jamais venir. Relevé sur les vingt PWA : cinq seulement
  vérifiaient périodiquement, et les quinze autres étaient toutes dans ce cas ou
  n'avaient simplement pas posé la prop.
  
  L'intervalle est extrait dans `useUpdateCheck`, avec désormais deux appelants
  et une seule implémentation. Il ne s'arme que sur un bandeau **autonome**,
  celui qui possède l'enregistrement du service worker : sous `AppUpdates`, le
  fournisseur le tient déjà, et le relancer ferait tourner deux minuteries pour
  un seul service worker. Le test le vérifie dans les deux sens — il compte les
  appels avec et sans bandeau sous le fournisseur, et refuse l'écart.

## 4.13.0

### Minor Changes

- 55f9855: **`pwa-icons` produit `apple-touch-icon.png`.**
  
  `pwa-doctor` réclamait déjà la balise `<link rel="apple-touch-icon">` en
  annonçant « pwa-icons la génère ». C'était faux : le générateur s'arrêtait à
  `icon-<taille>.png` et `icon-maskable.png`. Le socle se contredisait lui-même,
  et chaque application se débrouillait — un relevé des vingt-et-un sites en ligne
  trouve **six conventions différentes** pour cette seule balise, et cinq
  applications qui n'en ont aucune.
  
  Elle est écrite **par défaut**, contrairement au maskable qui reste sur
  demande. Les deux ne se valent pas : Android lit le manifeste et se rabat sur
  une icône `any` quand le maskable manque, tandis qu'iOS n'a que la balise
  `<link>` — sans ce fichier, il met une capture d'écran de la page sur l'écran
  d'accueil. `--no-apple` la retire, `--apple-size` la redimensionne (180 par
  défaut).
  
  C'est la seule icône du lot à être **opaque**. iOS ignore la transparence et
  compose un PNG à canal alpha sur du NOIR : une icône claire à fond transparent
  arrive cernée de sombre sur l'écran d'accueil alors qu'elle est correcte
  partout ailleurs. Le `flatten` la pose sur la couleur `--bg`.
  
  Au passage, le script ne lance plus `main()` à l'import : il passe par
  `estPointDEntree`, comme les autres bins du socle, et exporte `parseArgs` —
  ce qui rend ses options testables sans `sharp`.

## 4.12.2

### Patch Changes

- dcb7ceb: **`pwa-icons` créait ses fichiers mais pas son dossier.**
  
  Viser un sous-dossier (`--out public/icons`) échouait sur un `sharp: No such
  file or directory` qui ne nomme pas le dossier manquant. Le défaut ne se voyait
  pas avec la valeur par défaut — `public` existe toujours — mais c'est
  exactement ce que demande la convention d'icônes du socle : `pwaBaseOptions`
  déclare `icons/icon-192.png`, dans un SOUS-DOSSIER.
  
  Mesuré sur les vingt-et-un sites du parc en ligne : **`pwa-starter-kit` sert un
  manifeste dont les trois icônes répondent 404**. Ses icônes sont bien là, mais
  un cran plus haut (`icon-192.png` répond 200) — son script vise `--out public`,
  ce qui est précisément le contournement que ce défaut imposait. Chrome n'a que
  le manifeste pour trouver une icône : il reçoit trois 404 et fabrique une
  pastille à la lettre.
  
  Le squelette pourra revenir à `--out public/icons` une fois ce correctif
  publié.

## 4.12.1

### Patch Changes

- 208afa3: `vitest-setup` rend aux tests le `localStorage` de jsdom, que Node 26 masquait.
  
  **Depuis le passage du parc à Node 26, les suites Vitest n'éprouvaient plus le
  stockage du navigateur mais un secours en mémoire — sans qu'un mot soit dit.**
  
  La chaîne, muette d'un bout à l'autre :
  
  1. Node 26 pose lui-même `localStorage` sur `globalThis`. Sans
     `--localstorage-file` il se contente d'avertir (« ExperimentalWarning:
     localStorage is not available… ») et rend `undefined` — mais la PROPRIÉTÉ
     existe.
  2. `populateGlobal` de Vitest ne recopie une clé de la fenêtre jsdom que si elle
     n'est pas déjà sur `globalThis` — sa garde est
     `if (k in global) return keysArray.includes(k)`, et ni `localStorage` ni
     `sessionStorage` ne figurent dans cette liste d'exceptions. Le vrai
     `Storage` n'arrivait donc plus.
  3. `ensureStorage` voyait `undefined` et installait son secours : un objet
     adossé à une `Map`. Il honore l'INTERFACE (`getItem`, `setItem`, `length`,
     `key`) mais pas l'objet exotique — `Object.keys(localStorage)` rendait
     `['length','key','getItem','setItem','removeItem','clear']` au lieu des clés
     stockées, `{ ...localStorage }` et `localStorage.maClé` ne voyaient rien.
  
  `ensureStorage` va désormais chercher le vrai là où l'environnement jsdom de
  Vitest le laisse — `globalThis.jsdom.window` — et le préfère à tout le reste,
  **y compris à un secours déjà en place** : dans un processus de travail réutilisé
  d'un fichier de test au suivant, ce secours survivait à la fermeture de la
  fenêtre et traînait les données du fichier précédent. Le secours reste pour les
  environnements sans jsdom.
  
  Rien à changer côté applications. Mesuré sur `miss-badminton` sous Node 26.2.0
  réel : 93/93 avec ce seul correctif, sans rattrapage local (son échec
  `expected [] to have a length of 1` venait de là — voir miss-badminton#50).

## 4.12.0

### Minor Changes

- 05106d4: Ouvrir la porte à Vitest 5, et monter `@types/react` en 19.3.
  
  Les deux peers passent à **`^4.0.0 || ^5.0.0`** — `vitest` et `@vitest/browser`.
  Les deux plages, pas seulement la 5 : une app qui reste en 4 continue
  d'installer le socle sans rien changer, exactement comme la 4.10.0 l'avait fait
  pour ESLint 9 et 10. `@vitest/browser` et `@vitest/coverage-v8` épinglent
  `vitest` à la version EXACTE (`5.0.0`) : ces trois-là montent ensemble ou pas
  du tout, il n'y a pas de demi-mesure possible côté app.
  
  `@testing-library/jest-dom` acceptait déjà `^6.0.0 || ^7.0.0` ; rien à y faire.
  
  Côté devDependencies : `@types/react` et `@types/react-dom` en 19.3.0,
  `eslint-plugin-react-hooks` en 7.1.1. Les 1369 tests passent.
  
  **TypeScript reste en `~6.0.3`, et ce n'est pas un oubli.** `typescript@7.0.2`
  est le portage natif : son entrée principale n'exporte plus que
  `{ version, versionMajorMinor }`, l'API compilateur est passée sous
  `./unstable/*`, et `typescript-eslint@8.70.0` — la dernière publiée — déclare
  `typescript: ">=4.8.4 <6.1.0"` puis **refuse la 7.0 par une assertion à
  l'import**, ce qui fait échouer le chargement de la config ESLint pour tous les
  fichiers. Support amont suivi pour TS ≥ 7.1.

### Patch Changes

- 4f0889f: Aligner les outils du socle sur leur dernière version.
  
  `react` et `react-dom` en 19.3.0, `@types/node` en 26.5.1, `typescript-eslint`
  en 8.70.0, `globals` en 17.12.0, `eslint-plugin-react-refresh` en 0.5.6 — et
  `@changesets/cli` en **3.0.2**, une majeure. Éprouvée avant d'être posée :
  `changeset status` lit la configuration existante sans broncher et annonce bien
  le mineur en attente. Le pointeur `$schema` de `.changeset/config.json` suit le
  paquet installé, passé en 4.0.0.
  
  Rien ne sort du contenu publié : ce sont toutes des devDependencies, et les
  1369 tests passent. Le changeset existe pour que la release qui LIVRE
  l'élargissement `vitest ^4 || ^5` emporte aussi ces montées — sans publication,
  le parc reste bloqué sur Vitest 4.
  
  TypeScript reste en `~6.0.3` : la 7.0.2 est le portage natif, son entrée
  principale n'expose plus que `{ version, versionMajorMinor }`, et
  typescript-eslint la refuse par une assertion à l'import.

## 4.11.0

### Minor Changes

- 16dabed: `AnimationEvent` rétabli dans `vitest-setup`, et quatre plafonds levés.

  **Le correctif.** jsdom 30 n'expose plus `window.AnimationEvent` — `TransitionEvent`,
  lui, est resté. React choisit le nom de l'événement d'animation d'après la
  présence de ce constructeur : sans lui, il écoute la variante préfixée et
  n'entend jamais `animationend`. **Rien ne lève** : `onAnimationEnd` cesse
  simplement de se déclencher, tandis qu'un `addEventListener` natif continue de
  recevoir — ce qui achève de brouiller la piste. Constaté en montant
  `mister-miss-koh` de jsdom 26 à 30 : son bouton « favori » gardait son
  `data-pop`, et le test échouait à trois lignes de la vraie cause.
  `vitest-setup` pose désormais le constructeur quand il manque, là où
  `matchMedia`, `ResizeObserver` et `crypto.randomUUID` le sont déjà.

  **Quatre peers élargies, chacune sur une vérification et non sur une intention :**

  - `@testing-library/jest-dom` : `^6.0.0` → `^6.0.0 || ^7.0.0`. Ce dépôt tourne
    lui-même en 7.0.1 avec sa suite verte ; il interdisait aux apps ce qu'il
    pratique.
  - `web-vitals` : `^4.2.0` → `^4.2.0 || ^5.0.0 || ^6.0.0`. Installée pour de bon,
    la 6.0.0 expose bien les cinq fonctions que `web-vitals.js` cherche
    (`onCLS`, `onINP`, `onLCP`, `onTTFB`, `onFCP`) ; `onFID`, retiré en v5, est
    déjà sauté sans lever par le module.
  - `@commitlint/cli` et `@commitlint/config-conventional` : `^19.0.0` →
    `^19.0.0 || ^20.0.0 || ^21.0.0`. La 21.0.0 exécutée contre
    `commitlint-base.js` accepte un sujet conventionnel et refuse bien les deux
    règles que le socle ajoute (`type-enum`, `subject-case`).

  Ces quatre-là ne bloquaient rien — ce sont des peers **optionnelles** —, mais
  une plage qui ment finit par être crue.

  **`plafonds.mjs` distingue enfin ce qui bloque de ce qui gêne.** Il signalait
  sept plafonds sans dire lesquels mordent, alors que ce dépôt déclare trente-deux
  peers dont vingt-deux optionnelles : un conflit sur une peer optionnelle ne fait
  pas échouer `npm install`, un conflit sur une peer dure oui (`ERESOLVE`). La
  colonne « Mord ? » le dit, et `DECISIONS` porte les plafonds tenus volontairement
  — `typescript` (TS 7 est un chantier à part), `vitest` et `@vitest/browser` (la 4
  vient d'être adoptée) — avec leur raison et leur date : ils sortent du tableau
  d'action, ne posent plus d'annotation et ne rougissent plus `--strict`. Le relevé
  du socle affiche maintenant **zéro plafond à trancher**.

## 4.10.1

### Patch Changes

- 24728d6: Node 26.2.0 partout dans la CI, et Prettier 3.9.6.

  Le contenu publié ne bouge qu'à deux endroits : `pwa-doctor` conseille
  désormais d'écrire « 26.2.0 » dans un `.nvmrc` manquant, et les déclarations
  `.d.ts` sont reformatées par Prettier 3.9.6 (unions sur une ligne quand elles
  tiennent, `extends` collé, rupture avant `await import`) — aucun changement de
  type ni de comportement.

  Ce qui compte pour les consommateurs est ailleurs, et n'arrive que par cette
  publication : les réutilisables (`pwa-ci`, `pwa-deploy`, `pwa-lighthouse`,
  `pwa-worker-deploy`, `npm-publish`) et l'action `setup-pwa` prennent
  `node-version: '26.2.0'` par défaut. L'étiquette mobile `v4` ne suit qu'une
  release — sans elle, la modification resterait dans ce dépôt.

  `engines.node` reste `>=22`, délibérément : le relever serait une rupture, donc
  un `v5` et une migration des `uses:` sur vingt et un dépôts, pour un plancher
  que rien dans ce paquet n'exige. La matrice de CI éprouve donc les deux bouts —
  22, qu'on promet, et 26.2.0, qu'on épingle.

  Le détour `npx --yes npm@11` du job « squelette » disparaît : il contournait
  l'Arborist de npm 10.9.8 (Node 22) sur une dépendance `file:`, et Node 26.2.0
  embarque npm 11.13.0.

## 4.10.0

### Minor Changes

- 82048a4: **`components.css` est aussi publié par composant : une app n'importe plus que
  ce qu'elle monte.**

  **Tailwind 4 n'élague pas ce qui est écrit à la main dans `@layer components`**
  — vérifié sur un build réel, pas déduit : une page qui n'utilise aucun
  composant du paquet reçoit quand même **141 des 143 sélecteurs `[data-dwc]`**,
  soit 5,3 kB gzip et 42,6 kB bruts. Le fichier entier partait avec chaque
  application, quels que soient les composants montés.

  Les mêmes règles sont donc publiées en 24 morceaux, `components/base.css` puis
  un fichier par composant :

  ```css
  @import '@mister-guiiug/dev-pwa-config/components/base.css';
  @import '@mister-guiiug/dev-pwa-config/components/button.css';
  @import '@mister-guiiug/dev-pwa-config/components/field.css';
  ```

  Mesure de l'écart, même build : **2,6 kB gzip** pour une app à onze sections
  sur vingt-sept, contre 5,3 pour le fichier entier — **2,7 kB gzip et 26,7 kB
  bruts**. C'est modeste, et c'est dit tel quel : l'estimation qui a lancé ce
  chantier parlait de 8 à 12 kB gzip, la mesure l'a ramenée au tiers. Ce n'est
  pas un chantier de performance ; c'est la fin d'un gaspillage sans
  contrepartie.

  **`components.css` ne bouge pas** : il reste le fichier entier, et le défaut
  recommandé pour une app qui monte l'essentiel du catalogue. Les morceaux sont
  des DÉRIVÉS engendrés par `npm run sync`, jamais une seconde source à
  maintenir : le test les recompose règle pour règle et refuse la moindre perte,
  et la CI refuse une découpe périmée. `base.css` porte les quatre sections
  transversales (bases partagées, animations, contraste forcé, impression) : il
  s'importe toujours en premier.

- 82048a4: **Les 56 contrôles de `pwa-doctor` sont nommés, groupés, et jouables un par
  un.**

  `diagnose()` faisait **617 lignes d'un seul tenant** — l'instrument le plus
  exécuté du parc, lancé au `postbuild` de chaque application, et dont aucune
  règle ne pouvait être jouée seule, nommée dans une commande, ni corrigée sans
  lire les six cents autres.

  Il se compose désormais d'un **contexte lu une fois** (`contexteDepot`) et de
  **quatre familles** de règles (dépôt, workflows, source, build), toutes
  exportées et jouables séparément sur ce contexte. Le comportement est
  strictement inchangé : l'ordre d'exécution est le même — et il compte, un
  identifiant déjà émis étant ignoré — et les 38 tests existants n'ont pas bougé
  d'une ligne. Ce sont eux qui le prouvent.

  Trois entrées nouvelles en ligne de commande :

  ```bash
  npx pwa-doctor --regles                      # les 56 contrôles, par famille
  npx pwa-doctor --only spa-404,manifest-lang  # travailler sur deux d'entre eux
  npx pwa-doctor --skip wf-lighthouse          # en écarter un, le temps d'un essai
  ```

  `--only` et `--skip` servent à travailler **sur** un contrôle — le déboguer,
  mesurer ce qu'il coûte, écrire son correctif. Ce ne sont pas un moyen de se
  taire en CI : personne ne les écrit dans un workflow, et un identifiant inconnu
  fait échouer la commande (code 2) au lieu de rendre un rapport vide et faux.
  Pour ne pas suivre un contrôle ici, le geste reste le **refus motivé** de
  `package.json`, qui l'éteint sans le cacher.

  Le catalogue est figé dans le code et non déduit à l'exécution — une liste
  engendrée à la volée ne dirait rien d'un contrôle disparu par accident : le
  test le compare aux familles **dans les deux sens** et refuse le moindre écart.

  **Pourquoi maintenant.** `pwa-doctor --fix` est un chantier ouvert
  (`STRATEGIE.md` § 8). Il s'écrit règle par règle, ou pas du tout : ce découpage
  en est la condition, et c'est sa seule raison d'être.

- 19bcb58: **ESLint 10 est autorisé — et la recette qui le permet tient en trois gestes, pas
  deux.**

  Les peers `eslint` et `@eslint/js` acceptent désormais `^9.39.4 || ^10.0.0`, et
  le socle tourne lui-même en `eslint@10.10.0` / `@eslint/js@10.0.1` : installation
  propre sans `--legacy-peer-deps`, lint vert, 1363 tests verts sur Node 22 et 24.
  ESLint 9 est sorti du support et l'annonçait à chaque installation depuis des
  mois.

  **Ce que la première tentative avait raté**, et que la CI a refusé : élargir les
  peers ne suffit pas. La plage élargie autorise la 10, npm prend donc la plus
  haute, et bute sur `eslint-plugin-jsx-a11y@6.10.2`, qui plafonne à `^9` —
  `ERESOLVE`. Une app qui déclare `eslint` elle-même n'est pas touchée ; celle qui
  s'en remet à la peer du socle, si.

  **Et l'override seul est INERTE.** `$eslint` désigne la plage que le projet
  racine déclare en dépendance directe : sans déclaration, il ne renvoie à rien.
  D'où trois gestes côté app, et non deux :

  ```json
  "devDependencies": {
    "eslint": "^10.10.0",
    "@eslint/js": "^10.0.1"
  },
  "overrides": {
    "eslint-plugin-jsx-a11y": { "eslint": "$eslint" }
  }
  ```

  **Éprouvé de bout en bout** sur `pwa-starter-kit`, installé sur le paquet
  candidat : `npm install` résout sans forcer, puis lint (ESLint 10), `tsc -b`, ses
  28 tests, son build, son budget de poids et `pwa-doctor --strict` passent tous —
  0 défaut, 0 dette, 0 info.

  **Ce que ça demande aux apps.** Celles qui déclarent déjà `eslint@^9.39.4` : rien,
  elles montent quand elles veulent. Celles qui s'en remettent à la peer du socle :
  les trois gestes, sans quoi leur prochain `npm install` échoue. `ESLINT-10.md`
  porte la recette corrigée et l'ordre des opérations qui va avec.

- 82048a4: **Les sept langues ne voyagent plus ensemble : une app qui n'en parle qu'une ne
  paie plus les six autres.**

  Les sept dictionnaires de `react/labels` vivaient dans un unique objet
  littéral. Un objet littéral est UNE liaison : aucun bundler ne peut en retirer
  six langues, quelle que soit la finesse de son élagage. Or quinze modules
  `react/` appellent `useLabels` — `ErrorBanner`, `Sheet`, `ConfirmDialog`,
  `AppHeader`, `BottomNav`, `ThemeToggle`, `Toast`… — donc **toute application
  qui montait un seul d'entre eux embarquait les sept langues**, y compris le
  néerlandais dans une app qui ne parle que français.

  Mesuré le 10/09/2026 : **4,9 kB gzip** entre ce que le chemin des composants
  tire aujourd'hui (noyau + français, 3,8 kB) et ce qu'il tirait hier (8,8 kB).

  Chaque langue est désormais un module — `react/labels-fr` … `react/labels-nl`,
  huit nouveaux sous-chemins avec `react/labels-core`, qui porte le contexte et
  le français seul. Les composants importent le noyau.

  **Rien n'est retiré à personne, et rien ne devient asynchrone.** `react/labels`
  exporte toujours `LABELS`, `labelsFor`, `mergeLabels`, `useLabels` et un
  `LabelsProvider` qui résout les sept langues **synchronement** : les libellés
  d'un bouton ne peuvent pas arriver après lui. `createI18n` monte ce provider
  complet, comme avant — il reçoit la locale de l'app et doit la résoudre pour de
  bon. Une app multilingue n'a donc rien à changer ; elle paie ce qu'elle
  utilise, et c'est nouveau.

  **La voie légère**, pour une app qui parle une seule autre langue :

  ```tsx
  import es from '@mister-guiiug/dev-pwa-config/react/labels-es';
  import { LabelsProvider } from '@mister-guiiug/dev-pwa-config/react/labels-core';

  <LabelsProvider dictionary={es}>…</LabelsProvider>;
  ```

  Le noyau ne résout que le français : lui passer `locale="es"` sans `dictionary`
  rend le français **et le dit en développement**. Le repli silencieux est le
  défaut que la version à sept langues avait fermé le 02/09 ; il n'est pas
  rouvert par la petite porte.

  Deux gardes tiennent le découpage : aucun composant ne peut réimporter
  `./labels.js` (le test échoue en nommant le fichier fautif), et les sept
  dictionnaires ne peuvent pas diverger d'une clé.

- 82048a4: **Les plafonds du socle cessent d'être invisibles — et le premier d'entre eux
  s'est révélé plus coûteux que prévu.**

  Une `peerDependency` est un plafond pour les vingt applications : `"vitest":
"^4.0.0"` leur interdit Vitest 5, qu'elles le veuillent ou non. Et un plafond
  ne fait aucun bruit — ni au `npm install`, ni en CI, ni dans une app : il se
  découvre le jour où quelqu'un tente de monter, en conflit de peers, très loin
  d'ici.

  `node scripts/plafonds.mjs` compare chaque plage déclarée à la version publiée
  sous `latest` et ne retient que les plafonds qui excluent la majeure courante.
  Le premier relevé en a trouvé **neuf** : `eslint` et `@eslint/js` (9 → 10),
  `@commitlint/cli` et sa config (19 → 21), `@testing-library/jest-dom` (6 → 7),
  `vitest` et `@vitest/browser` (4 → 5), `typescript` (~6.0.3 → 7), `web-vitals`
  (4 → 6). Aucun n'était une décision : ils avaient cessé d'être regardés,
  Renovate n'ayant jamais tourné faute de `RENOVATE_TOKEN`. La sonde ferme ce
  trou **sans** jeton.

  Le workflow `Plafonds` la rejoue chaque lundi et sur toute PR qui touche
  `package.json`, et **reste vert** : un plafond assumé n'est pas un défaut, il
  doit seulement rester une décision.

  **Ce que la sonde a permis de mesurer tout de suite.** Lever le plafond
  d'ESLint a été tenté puis annulé dans la même passe : élargir les peers en
  `^9.39.4 || ^10.0.0` autorise npm à prendre la 10, qui bute sur le plafond de
  `eslint-plugin-jsx-a11y@6.10.2` (`^9`) — `ERESOLVE` sur toute app qui ne
  déclare pas `eslint` elle-même, à commencer par `pwa-starter-kit`. Le socle ne
  peut pas ouvrir cette porte seul : il faut la même passe pour lui et le
  squelette. Les peers restent donc en `^9.39.4`, et
  [`ESLINT-10.md`](../blob/main/ESLINT-10.md) porte désormais ce que l'essai a
  démenti.

  **Ce qui est gardé du chantier**, parce que ça vaut dans les deux cas : les
  **dix** `no-useless-assignment` du socle sont corrigés — la règle entre dans
  `recommended` avec ESLint 10, et le dossier en annonçait sept le 03/09, trois
  fichiers écrits depuis s'y étaient ajoutés — et les deux autres règles
  entrantes sont vérifiées à zéro occurrence.

  **Et la CI éprouve enfin ce que le paquet promet.** `engines` dit `>=22` et
  seul Node 22 était joué : le job `validate` tourne maintenant sur **22 et 24**.

### Patch Changes

- 82048a4: **Un tirer-pour-rafraîchir interrompu par le système ne rafraîchit plus.**

  `usePullToRefresh` posait le MÊME gestionnaire sur `touchend` et sur
  `touchcancel`. Or `touchcancel` ne dit pas « l'utilisateur a lâché » : il dit
  que le système a repris la main — un appel qui arrive, une alerte, un geste de
  bord, un doigt de trop. Un tirage interrompu au-delà du seuil lançait donc
  `onRefresh` : sur les écrans où il recharge depuis le réseau, une requête que
  personne n'avait demandée, au moment précis où l'attention est ailleurs.

  `touchcancel` remet désormais l'état à zéro, sans rien décider ; `touchend`
  seul rafraîchit. Le geste suivant repart proprement.

  **Trouvé en écrivant le premier des sept tests** qui couvrent les sept
  sous-chemins que le paquet publiait sans en éprouver un seul — `audio`,
  `react/use-feedback`, `react/use-install-prompt`, `react/use-prefetch`,
  `react/use-pull-to-refresh`, `react/use-qr-scanner`, `react/use-shake`. Les 144
  sous-chemins JS du paquet sont maintenant ouverts par un test.

## 4.9.0

### Minor Changes

- 23d9770: **Le nom du manifeste se lit au catalogue. Sans lui, huit applications se sont
  installées sous leur identifiant de dépôt.**

  `pwaBaseOptions({ id })` rendait `name: name ?? shortName ?? id`. Une app qui
  ne passait pas `name` — c'est-à-dire toute app fidèle à la promesse « le
  manifeste sort entier de `pwaBaseOptions({ id })` » — obtenait donc son SLUG.
  Sur un téléphone, le raccourci de l'écran d'accueil lit `short_name` : les
  gens ont eu **« mister-settle »** et **« mister-doc »** écrits sous l'icône.

  Le catalogue connaissait pourtant le nom depuis toujours ; il n'était lu que
  pour les couleurs. Il l'est maintenant aussi pour le nom, dans le même ordre
  que le reste : **l'explicite, puis le catalogue, puis l'identifiant**.

  ```js
  pwaBaseOptions({ id: 'miss-uwh' }); // name et short_name : « Miss UWH »
  pwaBaseOptions({ id: 'miss-uwh', name: 'Autre' }); // l'explicite gagne
  pwaBaseOptions({ id: 'miss-uwh', shortName: 'UWH' }); // renseigne les deux
  ```

  **Et le dernier recours s'annonce.** Une app hors catalogue et sans `name`
  reçoit désormais un avertissement au build, qui dit ce qu'on VERRA plutôt que
  ce qui manque : « le raccourci installé affichera _app-inconnue_ sous l'icône ».
  C'est le seul défaut du parc qui ne se voyait qu'une fois l'application
  installée — il a vécu dans huit dépôts jusqu'au 09/09/2026.

  **Ce que ça change pour les apps.** Celles qui passent `name` : rien. Celles
  qui n'en passent pas et figurent au catalogue : leur manifeste porte enfin leur
  nom, à leur prochaine construction — vérifier au passage que le catalogue dit
  bien ce qu'on veut voir sous l'icône, puisque c'est lui qui fait foi.

- 3600e55: **`auth.getSession()` n'est pas une lecture, et l'adaptateur le traitait comme
  telle. Une app sans réseau démarrait sur son écran de connexion.**

  Jeton d'accès périmé — et il ne vit qu'une heure — `getSession()` part le
  RENOUVELER contre le réseau, avec des reprises à intervalle croissant bornées
  par la fenêtre de rafraîchissement de Supabase. Sans réseau, aucune ne peut
  aboutir. Mesuré sur la production de `mister-doc` le 2026-09-10 : **27 secondes
  de « Chargement… », puis l'écran de connexion** — qu'on ne peut pas franchir
  hors ligne. Une application dont toutes les données étaient pourtant en cache
  sur l'appareil.

  Le même piège attendait une porte plus loin : `getAuthenticatorAssuranceLevel()`
  et tout appel PostgREST commencent eux aussi par `getSession()`, pour joindre le
  jeton.

  **`auth/stored-session` (nouveau sous-chemin)** lit la session écrite sur
  l'appareil sans passer par la bibliothèque. Le nom de case est RECONNU
  (`sb-<ref>-auth-token`), pas recalculé : reproduire la formule engagerait à la
  suivre à chaque version, et imposer `storageKey` aux apps déconnecterait d'un
  coup tous ceux dont la session est rangée sous l'ancien nom. La session est
  rendue **même périmée** — hors ligne, un jeton expiré ne dit rien de
  l'utilisateur, il dit qu'une heure a passé.

  **`supabaseAuthAdapter.getSession()`** ne dépend plus du réseau pour obtenir la
  session : hors ligne (`navigator.onLine === false`) il lit le stockage ; sinon
  il demande à Supabase mais **borne l'attente** — nouvelle option
  `sessionTimeoutMs`, 5 s par défaut. `navigator.onLine` ne protège que du cas
  franc : il est vrai derrière un portail captif comme sur un Wi-Fi qui ne route
  rien.

  **`supabaseAuthAdapter.mfaRequired(session)`** calcule le niveau d'assurance sur
  place — claim `aal` du jeton, facteurs vérifiés de la session — au lieu
  d'appeler `getAuthenticatorAssuranceLevel()`. Son commentaire affirmait déjà
  « aucun appel réseau » ; c'est cette phrase, plus que le code, qui a laissé la
  panne s'installer. Le calcul est publié à part :
  `assuranceLevelFromSession` dans `auth/mfa`.

  **Le défi TOTP n'est pas contourné pour autant.** Une session en `aal1` avec un
  facteur vérifié rend toujours « défi requis », sans réseau comme avec — c'est ce
  qui distingue ce calcul d'un « pas de défi » de confort, et un test le fixe.

  **Changement de comportement à noter** : `mfaRequired()` ne consulte plus
  `auth.mfa` et ne lève plus l'erreur de l'API. Il lit la session que le port lui
  tend déjà (`mfaRequired?(session)`, contrat inchangé). Une app qui truquait
  `getAuthenticatorAssuranceLevel()` dans ses tests doit désormais donner un jeton
  et des facteurs à sa session.

## 4.8.0

### Minor Changes

- d9869f9: **`pwa-doctor` gagne un droit de réponse, et `secrets: inherit` devient un
  défaut.** Les deux vont ensemble : le second serait une faute sans le premier.

  **Le droit de réponse.** `pwaDoctor.refus` dans `package.json` associe l'id
  d'un contrôle à la RAISON de ne pas le suivre ici :

  ```json
  "pwaDoctor": {
    "refus": { "wf-lighthouse": "app interne, aucun site publié" }
  }
  ```

  La ligne sort alors en `– refus`, avec sa raison sous les yeux, et ne compte
  plus dans le code de sortie. Trois règles la tiennent honnête : une raison
  vide n'est pas un refus (l'entrée est ignorée, le contrôle reprend son niveau
  — on refuse en disant pourquoi, ou on ne refuse pas) ; un refus n'efface rien,
  la ligne reste au rapport ; et un refus qui n'excuse plus rien **se signale
  lui-même** en info, sinon la liste d'exceptions grossit d'un cran à chaque
  décision et ne redescend jamais.

  Ce qui manquait se voyait déjà : les e2e de mister-puzzle sont volontairement
  sans étiquette — « hygiène locale, pas la porte de la CI », décision assumée —
  et le docteur ne savait que la compter, faute de pouvoir l'entendre.

  **La promotion.** Le contrôle `secrets-inherit` existait, en dette, avec ses
  tests et le dépouillement des commentaires qui distingue la ligne de celui qui
  met en garde contre elle. Il n'a rien empêché : au relevé du 06/09/2026,
  **dix-sept dépôts sur dix-sept** l'écrivaient, dans quarante-sept fichiers.
  Aucune app ne lance `--strict`, donc la dette ne coûtait rien — et une dette
  que rien ne force ne se paie jamais.

  Ce que la ligne fait, elle : elle remet **tout le trousseau du dépôt** au
  workflow appelé, à chaque exécution. Or `pwa-ci.yml` et `pwa-lighthouse.yml`
  ne déclarent **aucun** secret (`secrets.GITHUB_TOKEN` est fourni d'office à un
  workflow appelé), et `pwa-deploy.yml` n'en déclare qu'un,
  `FIREBASE_SERVICE_ACCOUNT_KEY` — que le seul dépôt qui déploie sur Firebase
  nomme désormais.

  La définition du verdict s'élargit en conséquence, d'un cas vers un principe :
  un DÉFAUT est ce qui **nuit déjà** — parce que quelqu'un en souffre (pas
  installable, 404) ou parce que le dépôt **expose à chaque run** ce qu'il n'a
  pas à exposer.

  **Ce que ça demande aux apps.** Rien pour celles du parc : elles sont revenues
  à zéro par campagne les 06 et 07/09/2026, la ligne y étant remplacée par le
  commentaire qui explique son absence. Reste le miroir `mister-family-map`, qui
  ne se corrige pas par PR : ou bien il est régénéré depuis bac-sable (déjà
  corrigé), ou bien il écrit son refus — c'est exactement le cas pour lequel le
  droit de réponse existe.

### Patch Changes

- **`mister-settle` entre au catalogue — la vingtième app de la famille.**

  Partage de dépenses entre proches, née le 07/09/2026 de `create-lg-pwa-app` et
  livrée en quatorze lots dans la journée. Elle consomme **58 sous-chemins**, ce
  qu'aucune autre app n'approche : première adoptante de `sync-queue`, `csv`,
  `xlsx`, `image` et `react/use-action-guard` **ensemble** — l'hors-ligne de
  l'ADR 0015 du squelette, joué de bout en bout, file de création idempotente
  comprise.

  Ce qui entre avec elle : sa fiche (`outils`, backend `supabase`), son port de
  développement (5209), sa palette **relevée** dans son `src/index.css`, et le
  relevé d'adoption refait sur les vingt dépôts. Les apps la verront dans leur
  `<FamilyApps>` à leur prochaine montée de version.

  Deux enseignements pour le paquet, tirés de sa construction :
  - `createSupabaseClientFactory` ne voit pas `import.meta.env` du consommateur —
    sans l'option `env`, une app publiée annonce « configuration manquante » ;
  - le contrôle « liens-famille » de `pwa-doctor` lit un `/*` écrit **dans une
    chaîne** comme un commentaire de bloc, et avale le `<Routes>` qui suit : une
    app qui route en `matchPath('/e/:id/*')` se voyait reprocher des liens
    absents.

## 4.7.0

### Minor Changes

- d645f81: **Le bandeau d'installation ne s'affichait jamais sur iPhone, et un « Plus
  tard » valait pour toujours.**

  Deux défauts d'un même module, mesurés sur les vingt PWA du parc.

  **1. `beforeinstallprompt` n'existe pas sur iOS ni sur Safari.** Le bandeau
  n'ayant que cet événement pour se déclencher, il était du code mort sur
  l'appareil où l'on installe le plus. `miss-dice` l'avait écrit noir sur blanc
  dans son propre code — « sur les navigateurs sans cet événement (Firefox, iOS),
  `canInstall` reste faux et l'UI ne s'affiche pas » — sans pouvoir y remédier,
  puisque la réponse était dans le paquet. Sur les six apps qui montaient un
  bandeau, **une seule** (`mister-doc`) avait écrit le repli en instructions.

  **2. Le refus était définitif.** Un `'1'` dans `localStorage`, et plus personne
  ne reparlait d'installation — alors que le bouton dit « Plus tard ». Les cinq
  copies locales avaient exactement le même défaut.

  ## Ce qui entre

  Un sous-chemin **`/install`**, sans React : « est-elle déjà installée ? »,
  « installable comment ici ? », « faut-il proposer maintenant ? ». La règle vit
  là plutôt que dans le hook parce qu'une décision enfermée dans un `useEffect`
  ne se teste qu'avec un DOM et une horloge, et que celle-ci se teste avec ni
  l'un ni l'autre.

  **La cadence, par défaut** : au premier lancement, puis tous les 30 jours,
  3 fois en tout, et plus rien. Réglable (`snoozeDays`, `maxPrompts`,
  `minVisits`), ou désactivable — `cadence={false}` pour un écran de réglages, où
  l'utilisateur est venu chercher l'installation et où un quota n'aurait pas de
  sens.

  **Un affichage arme le report**, pas seulement le clic sur « Plus tard ». Le
  cas fréquent n'est pas le clic, c'est l'onglet fermé sans rien toucher : si
  seul le clic reportait, cet utilisateur-là reverrait le bandeau à chaque
  chargement jusqu'à épuisement du quota. C'est la différence entre « de temps en
  temps » et « tout le temps ».

  **Les instructions, en sept langues** (`install.howIos`, `howSafari`,
  `howGeneric`). Elles remplacent la description : là où rien n'installe tout
  seul, la marche à suivre EST le contenu utile, et `components.css` lui rend
  l'encre du texte courant — du gris atténué sur un aplat `primary-soft` est
  précisément la composition que le relevé de contraste du 06/09 a trouvée sous
  AA, et ici elle porterait la seule information de la carte.

  **Détection élargie.** `installed` reconnaissait le seul `standalone` ; il
  reconnaît les quatre modes d'affichage installés — un jeu en `fullscreen`, une
  app de bureau en `window-controls-overlay` se voyaient proposer une
  installation qu'elles avaient déjà. S'y ajoute `getInstalledRelatedApps()`,
  seul signal qui distingue « pas installée » de « installée, mais consultée dans
  un onglet » ; il ne sert qu'à confirmer, jamais à infirmer.

  **On ne devine jamais.** Chromium se tait : son événement viendra ou ne viendra
  pas, et afficher un tutoriel à qui aura une vraie invite une seconde plus tard
  serait pire que rien. Les navigateurs intégrés à une autre application
  (Facebook, Instagram…) n'installent pas : leur montrer « ouvrez le menu » est
  une consigne inapplicable, donc on se tait aussi.

  ## Compatibilité

  `canInstall`, `installed` et `promptInstall` gardent leur sens exact : une app
  qui ne lit qu'eux ne voit aucune différence. Un refus écrit avant cette version
  est **migré en report d'une période**, pas en silence définitif — le bouton qui
  l'avait écrit disait « Plus tard », et le traduire en « jamais » trahirait ce
  que l'utilisateur a lu ; le traduire en « tout de suite » lui reproposerait dès
  la première visite après la mise à jour. Une app qui avait personnalisé
  `dismissKey` garde le bénéfice du sien.

  Corrige aussi une dérive du typage : `labels.footer.issues` existait dans le
  dictionnaire depuis la 4.5.0 mais manquait au `.d.ts`, donc ne compilait pas
  chez les consommateurs.

## 4.6.1

### Patch Changes

- 2406d0a: **`pwa-bindings` ne posait rien sur Windows — la seule plateforme pour laquelle
  il existe.**

  La 4.6.0 lançait `npm.cmd` en le nommant explicitement, pour éviter d'avoir à
  demander un interpréteur. Or `npm` est un **fichier de commandes**, et depuis le
  correctif de CVE-2024-27980 Node refuse de lancer un `.cmd` sans interpréteur :
  `spawnSync` rend `EINVAL`. L'outil imprimait donc la bonne liste, épinglée, puis
  échouait juste avant de l'installer — `[bindings] ❌ spawnSync npm.cmd EINVAL`.
  Sur Linux et macOS, où `npm` est un exécutable ordinaire, rien n'était visible :
  c'est exactement la plateforme où l'outil ne sert à rien.

  Windows passe désormais par l'interpréteur, et par une **ligne unique** : avec un
  tableau d'arguments, Node avertit (DEP0190) que les arguments d'un `shell: true`
  ne sont pas échappés mais concaténés — un avertissement à chaque exécution.
  La concaténation est sans danger ici, et c'est la validation qui le garantit :
  chaque nom et chaque version a déjà passé `NOM_VALIDE` / `VERSION_VALIDE`, qui
  n'admettent ni espace ni métacaractère. Ailleurs, aucun interpréteur n'est
  demandé.

  Le test qui échouait n'inspecte pas la forme de l'appel, il **l'exécute** : c'est
  le seul contrôle qui pouvait voir le défaut, puisque la construction de la
  commande était correcte de bout en bout.

## 4.6.0

### Minor Changes

- 02ae951: **`pwa-bindings` : les binaires natifs du poste, aux versions du lockfile.**

  Là où le `.npmrc` d'une app épingle `os=linux` — pour que le lockfile reste
  celui de la CI —, `npm ci` n'installe aucun binaire natif Windows ou macOS, et
  `tsc`, les tests et le build s'arrêtent sur « Cannot find native binding ». La
  parade circulait de main en main, jamais écrite dans un dépôt, et **sans numéro
  de version** :

  ```bash
  npm i --no-save @rolldown/binding-win32-x64-msvc lightningcss-win32-x64-msvc …
  ```

  Or `npm i <nom>` installe la DERNIÈRE version publiée, pas celle que le lockfile
  a résolue : le poste fait alors tourner un compilateur que la CI n'a jamais vu.

  Mesuré sur `mister-footcoach` le 06/09/2026 : `@rolldown/binding-win32-x64-msvc`
  **1.2.7** posé là où le lockfile disait **1.1.5**. Le transformeur de 1.2.7
  conserve davantage de commentaires à travers la transformation JSX, donc des
  indices `istanbul ignore` qui ne survivaient pas survivaient — et
  `ast-v8-to-istanbul` retire du rapport le sous-arbre annoté. Deux fichiers y
  perdaient une région entière, **entièrement couverte** : 75.67 / 74.83 / 71.18 /
  76.13 sur le poste contre 75.72 / 75.22 / 71.26 / 76.18 en CI. Les seuils de
  couverture de l'app, calés sur le poste, étaient donc la mesure exacte d'une
  installation abîmée — et la CI restait verte en gardant la mauvaise référence.

  `npx pwa-bindings` lit `package-lock.json` et pose ce qu'il y trouve, épinglé.
  La liste des paquets n'est pas écrite : est retenue toute entrée dont les
  contraintes `os` / `cpu` / `libc` désignent ce poste — exactement ce que npm
  aurait installé sans le `.npmrc`. C'est ce qui permet de rester juste quand les
  versions diffèrent d'une app à l'autre (le même jour, `@rolldown/binding` valait
  1.0.3 sur `miss-uwh`, 1.1.5 sur `mister-footcoach`, 1.2.5 ici) et à la première
  montée de version. `--dry-run` imprime la commande sans l'exécuter.

## 4.5.2

### Patch Changes

- **La matrice E2E de `pwa-ci.yml` sait enfin nommer un téléphone.** `e2e-project`
  partait à la fois dans `--project=` et dans `playwright install`, qui ne connaît
  que des NAVIGATEURS : `playwright install mobile-chrome` répond « Invalid
  installation targets ». Les deux projets mobiles de la matrice famille
  (`mobile-chrome` = Pixel 5, `mobile-safari` = iPhone 12, posés par `pwaProjects`)
  étaient donc **inexprimables en CI**, et l'entrée n'en acceptait qu'un seul de
  toute façon.

  Ce que cet angle mort a coûté : deux tests de `e2e/navigation.spec.ts` de
  miss-badminton échouaient sur ces deux projets **depuis toujours** — un lien de
  la barre latérale, cherché sous le seuil `md` où elle n'existe pas. Personne ne
  les jouait, donc personne ne le savait.

  `e2e-project` accepte désormais une **liste** séparée par des espaces. Une étape
  la lit une fois et en tire trois choses : les `--project=` des deux étapes
  Playwright, les navigateurs à installer, et le nom de l'artefact de rapport (une
  liste y mettrait un espace). Les navigateurs se **déduisent** du projet —
  `mobile-chrome` → chromium, `mobile-safari` → webkit — et se **dédoublonnent** :
  `chromium mobile-chrome` n'installe qu'un binaire, Pixel 5 tournant sur le même.
  `e2e-install` reste la sortie de secours pour un `extraProjects` maison, dont le
  nom ne désigne aucun navigateur.

  **Le défaut ne bouge pas** (`chromium`) : ouvrir la matrice pour tout le parc
  d'un coup rendrait rouges des CI qui ne demandaient rien — c'est exactement ce
  que miss-badminton a découvert en jouant enfin ses mobiles. L'ouverture est un
  opt-in, app par app.

  Le prix, mesuré le 06/09/2026 sur miss-badminton : le job E2E coûte 63 s dont 39
  de mise en place (`setup-pwa` 18, `playwright install --with-deps` 20) ; toute la
  matrice ne représente que 71 s de tests (chromium 6,7 · firefox 34,8 · webkit
  12,1 · mobile-chrome 6,9 · mobile-safari 10,9). Ajouter `mobile-chrome` à un run
  chromium coûte donc **sept secondes et aucun téléchargement**.

  Sûreté : chaque nom est filtré sur `[A-Za-z0-9._-]` avant de devenir un argument,
  et `set -f` empêche un motif de s'expanser en noms de fichiers. Les entrées
  n'entrent toujours dans le job que par le bloc `env:`. Les tests **exécutent** le
  corps de l'étape sous `bash`, avec un `GITHUB_ENV` et un `GITHUB_OUTPUT` de bac à
  sable : c'est le script réel qui répond, pas une regex recopiée à côté.

  Le paquet publié ne change pas d'un octet — cette version existe pour faire
  avancer l'étiquette mobile `v4`, seul chemin par lequel un réutilisable atteint
  les dix-neuf dépôts qui le consomment.

## 4.5.1

### Patch Changes

- 6091697: **`pwa-screenshots` vérifie que l'adresse qu'il ouvre reste sur la boucle locale.** L'adresse servie était fabriquée par concaténation — `http://localhost:${port}` devant une base lue dans `dist/index.html`, ou passée en `--base`. Ni l'une ni l'autre n'est écrite par le script, et la garantie reposait entièrement sur leur FORME : tant que la base commence par une barre, l'hôte ne bouge pas. Rien ne l'exigeait, et une référence protocol-relative (`//ailleurs/`) change d'hôte dès qu'on la résout — c'est ce que CodeQL relevait (`js/file-access-to-http`, « le contenu d'un fichier atteint une requête sortante », alerte 27). Le nouveau `adresseLocale(port, base)` construit l'URL contre une origine fixe puis **compare l'origine obtenue**, seul contrôle qui tienne quelle que soit la valeur reçue ; une base qui sortirait de `http://localhost:<port>` arrête le script avant même de démarrer le serveur d'aperçu, avec un message qui la nomme. `--url` n'est pas concerné : c'est une adresse que l'appelant donne, pas une valeur déduite d'un fichier. Aucun changement pour les appels normaux.
- 8cea04d: **« Signaler un problème » portait la flèche d'un autre rôle, et le contrat
  d'icônes se contredisait lui-même.**

  `DEFAULT_ICONS.issue` valait `ExternalLinkIcon` — le dessin d'`external` —
  pendant que `LUCIDE_NAMES.issue` valait `Bug`. Une app avec `lucide-react`
  affichait donc un insecte, une app sans affichait une flèche : **deux dessins
  pour un rôle**, ce que ce module existe précisément pour empêcher (« deux
  langages visuels dans la même interface, sans que personne l'ait décidé »).
  Sur les neuf rôles, `issue` était le seul dans ce cas.

  À l'écran, l'effet était pire que l'incohérence. La flèche dit « ce lien sort
  du site », ce qui est vrai des **trois** liens du pied de page : elle ne
  distinguait rien, et entre l'octocat de « Code source » et la tasse de
  « M'offrir un café », elle se lisait comme un glyphe égaré plutôt que comme une
  icône. Elle pesait aussi moins que ses deux voisines — 14 px de contour fin
  contre 16.

  `BugIcon` est un dessin original, à la taille des deux autres (16 px), et
  volontairement pauvre en traits : un corps, deux antennes, quatre pattes. À
  16 px, un thorax segmenté et six pattes deviennent une tache.

  **Le garde qui manquait.** `themes-icons-rive.test.mjs` vérifiait déjà que les
  deux tables ont les mêmes clés — ce qui était vrai, et ne suffisait pas. Un
  nouveau test compare leur **partage** : deux rôles servis par le même repli
  doivent l'être par le même nom lucide, et réciproquement. Un rôle qui emprunte
  le dessin d'un autre d'un seul côté échoue désormais, nommément. Vérifié par
  falsification : remettre `issue: ExternalLinkIcon` le fait rougir.

  Une app qui fournit déjà ses propres icônes (`IconsProvider`) ne change de
  rien, et celles sur lucide non plus — elles voyaient déjà un insecte.

## 4.5.0

### Minor Changes

- 774b2b0: **Règle famille : les trois liens sur deux écrans, et deux seulement.** Le code source, « M'offrir un café » et « Signaler un problème » sont visibles sur l'accueil ET sur À propos / Réglages — et nulle part ailleurs. La coquille n'est plus une façon de tenir la règle : un `<AppFooter>` rendu hors des `<Routes>` suit chaque écran, plateau de jeu et formulaires compris. `pwa-doctor` (`liens-famille`) le dit désormais — une dette pour le pied de page rendu par la coquille (« sur tous les écrans »), une autre pour un troisième écran ou un écran qui n'est ni l'accueil ni À propos / Réglages (« N écrans (…) », nommés) — et le geste est le même : `<AppFooter repoUrl={REPO_URL} issues />` dans l'écran d'accueil et dans À propos / Réglages. Il résout une indirection côté écrans (`<Footer/>` défini à part, rendu par deux écrans) et lit la condition d'une coquille sans routeur (`{screen === 'x' && <X />}` n'est pas « partout »). Relevé du 06/09/2026 sur vingt dépôts : une app tient la règle (`mister-molkky`), seize rendent le pied de page par la coquille — dont le squelette —, deux sur trois écrans, une sans lien. En `--strict`, cette dette fait échouer la CI : le squelette passe le premier, les apps suivent à la montée.
- 66998fb: **Le toast porte une action : annuler plutôt que confirmer.** `ConfirmDialog` du socle est posé sur **quatorze** apps, `useUndoableState` sur **aucune** — quatorze demandent « êtes-vous sûr ? » avant chaque suppression, pas une n'offre de revenir en arrière après (relevé du 06/09/2026 : `miss-contraction` a un bandeau maison après _enregistrement_, `miss-badminton`, `mister-molkky` et `miss-dice` annulent un coup et non une ligne, `mister-miss-koh` et `mister-family-map` suppriment logiquement sans écran de restauration). Le geste manquait parce que le toast n'avait aucune notion d'action, et six apps s'apprêtaient à réécrire chacune la sienne. `show(message, { action: { onAction } })` rend un vrai `<button>` DANS le message : libellé par défaut « Annuler » dans les sept langues de `labels` — `toast.undo`, distinct de `confirm.cancel` parce que six langues sur sept distinguent « défaire » de « renoncer » —, `action.label` pour un autre mot (« Rouvrir », « Voir »), et il agit puis referme. **Sa durée de vie est un plancher de 8 s**, pas la durée ordinaire : lire, décider PUIS atteindre un bouton à la souris ou en trois tabulations ne tient pas dans les cinq secondes de l'ordinaire (8 s est la seule mesure du parc, l'`UNDO_MS` de `miss-contraction`) ; un fournisseur réglé plus haut garde sa valeur, une `duration` explicite l'emporte et redevient la responsabilité de l'app. Sans `onAction`, rien n'est rendu — un libellé seul promet une annulation que personne n'exécute. Côté accessibilité, le focus qui se pose sur le bouton suspend le rebours (WCAG 2.2.1), sinon le message s'effacerait sous les doigts de qui vient l'atteindre ; chaque message reste clé sur son `id`, donc le rendu déclenché par cette suspension ne réinsère rien dans la région vivante et le lecteur d'écran ne relit pas le message à chaque survol. `ToastViewport` valide l'action pour son compte : les apps qui tiennent la file sur zustand (`miss-supaboss`, `miss-uwh`) en héritent sans passer par le fournisseur. `components.css` habille `[data-dwc='toast-action']` — un texte souligné et non un aplat, qui demanderait un contour transparent (invisible en contraste forcé) et un libellé en `--dwc-primary-contrast` (blanc sur blanc à l'impression) —, et le showroom en porte la fiche, l'extrait de code, la note d'accessibilité et deux pièges.

### Patch Changes

- 28799cc: **Le bandeau de mise à jour flotte au-dessus de la barre basse collée.** `components.css` habillait `[data-dwc='update-banner']` et `[data-dwc='offline-ready']` sans les placer ; rendus après `children`, ils finissaient en flux tout en bas du document — sous `BottomNav placement="fixed"`, hors écran puis sous la barre, « Recharger » inatteignable (mister-miss-koh, le squelette, miss-lookhouse). Sous cette barre, et seulement sous elle, le bandeau est désormais `position: fixed` au-dessus (`z-index: 25`, entre la barre à 20 et l'en-tête à 30), avec l'entrée `dwc-rise` éteinte sous `prefers-reduced-motion` ; les toasts surgissent au-dessus de la barre aussi. L'empreinte de la barre (4,5 rem + zone sûre) n'est plus écrite qu'une fois, dans `--_dwc-bottom-nav-reserve`, lue par la réserve de `PageContainer`, les toasts et le bandeau. Sans barre collée, rien ne bouge. Une app qui plaçait le bandeau elle-même et adopte la barre collée retire son placement maison — mister-miss-koh porte la règle côté app depuis sa PR #12 et pourra la retirer à la montée.
- 6e4c114: **Deux couleurs que `components.css` fabriquait tombaient sous AA dans presque la moitié du parc.** Elles ont été relevées le 06/09/2026 par axe sur `/profil` de mister-family-map, à la PREMIÈRE exécution réelle d'une suite a11y qui n'avait jamais tourné en CI — son `e2e-grep` valait `@critical` et aucun titre `@a11y` n'y correspondait, donc Playwright imprimait « No tests found » en rendant 0. `[data-dwc='app-version-details']` posait `opacity: .85` **sur** du `--dwc-text-soft` : l'opacité compose une TROISIÈME couleur, plus pâle que le rôle « soft » choisi par la palette et sur laquelle aucune palette ne s'est prononcée (`#707871` sur `#fefcf6`, 4,43 pour 4,5 exigé) — elle passait sous 4,5:1 dans **quatorze des trente-six palettes**. La règle disparaît : la discrétion voulue est le rôle du jeton, pas d'un voile posé dessus. `[data-dwc='maturity']` employait `--dwc-success` / `--dwc-warning`, des couleurs de SIGNAL calibrées pour une pastille ou un liseré, comme couleur de TEXTE à 0.68rem (~10,9 px) — du petit texte, donc le seuil 4,5:1 : le libellé de maturité était illisible dans **quinze palettes sur trente-six** (`stable`) et **douze** (`beta`), sur l'écran même qui liste les autres apps de la famille. Les deux mélangent désormais leur couleur de signal vers `--dwc-text` à 60 % : le mélange pousse la teinte vers celle du texte de l'app, donc vers le contraste, dans les DEUX schémas — plus sombre en clair, plus clair en sombre — sans que le paquet impose de couleur. 60 % est le point mesuré où les trente-six palettes passent en gardant la teinte reconnaissable. Deux tests de `themes.test.mjs` figent la disparition du piège en lisant les **valeurs de la feuille** et non des constantes recopiées : remettre une opacité sur le bloc version, ou remonter le pourcentage du `color-mix`, fait échouer nommément les palettes concernées (vérifié : à 90 %, `miss-badminton/light` tombe à 3,87:1). `AA_PAIRS` ne pouvait pas les voir — il compare des jetons entre eux, jamais les couleurs que la feuille compose à partir d'eux.
- 66998fb: **`pwa-doctor` — nouveau défaut `issues-desactivees` : le lien « Signaler un problème » mène-t-il quelque part ?** `miss-supatool` l'affichait le 06/09/2026 et `github.com/mister-guiiug/miss-supatool/issues/new?template=bug.yml` répondait **404** : les issues du dépôt étaient désactivées (`miss-ticket-pwa` aussi). Un canal de retour mort est pire que pas de canal — l'utilisateur clique, se cogne, et n'essaie pas deux fois. Les deux dépôts ont été rouverts le jour même et répondent 200 : ce contrôle ne répare donc rien aujourd'hui, il empêche la rechute (une case se décoche en deux clics, un dépôt neuf peut naître sans, et le code de l'app est écrit exactement pareil dans les deux cas). Il se déclenche quand l'app propose de signaler — `<AppFooter … issues>` ou l'appel direct à `issueReportUrl` / `currentIssueReportUrl` d'un pied de page maison, lus hors des commentaires et hors des tests — **et** que le dépôt refuse les issues. C'est le seul fait du docteur qui ne se lise pas sur le disque : `run()` interroge l'API GitHub quand un jeton est là (`pwa-ci.yml` passe désormais `github.token`, qui ne demande rien à l'appelant : `metadata: read` est toujours accordé) et passe le résultat à `diagnose(dir, faits)`, qui reste pure. **Sans jeton, sans réseau, sur une réponse inattendue — DNS, 401, 404, JSON illisible, délai de 8 s dépassé — ou sur un dépôt qu'on n'a pas su nommer sans deviner, le fait vaut `null` et le contrôle se tait** : ni « probablement », ni « à vérifier », rien. C'est la règle d'`escapesSite`, qui refuse d'accuser sur un préfixe inconnu, et le contraire du repli qui faisait de tout asset absolu un défaut. Le dépôt est identifié par le catalogue de la famille, puis par `repository` du `package.json`, puis par `GITHUB_REPOSITORY` — ce dernier seulement quand le dossier diagnostiqué EST la copie de travail du run, sinon un `--dir /tmp/…` lancé depuis la CI d'un autre dépôt jugerait le mauvais dépôt sans jamais le dire. `--no-github` coupe l'appel pour un diagnostic strictement hors ligne.
- 2c3ba14: **Le lien « Signaler un problème » était illisible, et rien ne pouvait le voir.**

  `AppFooter issues` (4.4.0) pose `[data-dwc='footer-issues']` à côté de
  `footer-source` et `footer-sponsor` ; `components.css` n'habillait que les deux
  premiers. Le troisième héritait donc de la couleur du texte courant : sur un
  fond sombre, noir sur violet nuit — **contraste 1,08**, relevé « serious » par
  axe sur mister-qowa. Huit applications l'affichent en production.

  Il rejoint ses deux voisins dans les trois règles qui les concernent : la cible
  tactile de 2,75 rem, la couleur et la mise en ligne, et l'état survolé.

  **Le garde qui manquait.** Rien ne croisait les marqueurs que `react/` ÉMET avec
  ceux que la feuille habille — un défaut invisible à la compilation, au test
  unitaire et à la relecture du composant, visible seulement à l'écran et
  seulement en thème sombre. `test/components-css.test.mjs` fait désormais ce
  croisement, avec la liste écrite des cinq marqueurs volontairement sans règle
  (`visually-hidden` et `skip-link`, habillés par classe dans `tokens.css` ;
  `app-version-label` et `family-apps`, qui héritent ou délèguent à leurs
  enfants ; `sparkline-last`, peint par son attribut `fill`) — chacun avec ce qui
  l'habille à la place. Un second test refuse une dispense devenue inutile, pour
  que la liste ne survive pas à ce qu'elle protège.

  Vérifié par falsification : en retirant les trois règles, le garde échoue en
  nommant `footer-issues (react/app-footer.js)`.

- 6c4c742: **Les quatre bins du paquet ne s'exécutaient PAS depuis `node_modules/.bin` — donc jamais en CI, donc nulle part.** `pwa-doctor`, `pwa-bundle-budget`, `pwa-screenshots` et `pwa-pgtap` finissaient tous sur le même garde d'entrée : `import.meta.url === pathToFileURL(process.argv[1]).href`. Or ces deux chemins ne désignent le même fichier que lorsqu'aucun lien ne se trouve sur la route — Node résout le realpath du module d'entrée pour `import.meta.url`, et laisse `process.argv[1]` sur le chemin tel qu'on l'a tapé. Sous POSIX, `npm` installe `node_modules/.bin/pwa-doctor` en **lien symbolique** vers `scripts/pwa-doctor.mjs` : les deux diffèrent, le garde est faux, et le bin **sort en silence avec le code 0**. Sous Windows le cmd-shim passe un chemin bourré de `..` que `pathToFileURL` normalise — le garde tenait, et personne ne voyait rien ; sauf avec un `node_modules` monté en jonction, où le parc avait déjà relevé le symptôme sans en comprendre la cause. **Mesuré le 06/09/2026** : `mister-miss-koh`, run 34045499498, étape « Doctor (conformité au parc) » — `npx pwa-doctor` dure 0,31 s et n'imprime rien, alors que `format()` imprime toujours, inconditionnellement, une ligne de résumé ; idem pour `pwa-starter-kit` (run 34041572861) et pour le job « Le squelette » du socle (run 34046133821). Vingt dépôts avaient une étape de CI verte qui ne contrôlait rien, `pwa-bundle-budget` n'a jamais tranché sur un seul build, et le défaut `issues-desactivees` — qui n'a de sens qu'en CI, seul endroit où un jeton permet de lire l'état du dépôt — ne s'exécutait nulle part. `pwa-icons` échappait au piège pour la seule raison qu'il appelle `main()` directement, sans garde.

  Le garde vit désormais dans `scripts/entree.mjs` (`estPointDEntree(import.meta.url)`) et **compare des realpath des deux côtés**, ce qui règle d'un coup le lien symbolique POSIX, le cmd-shim Windows, la jonction Windows et l'import par un test (où `argv[1]` désigne le lanceur, un autre fichier pour de bon). Un `argv[1]` absent ou qui ne mène nulle part rend `false` sans lever. `test/entree-bins.test.mjs` lance les quatre bins **par un chemin qui n'est pas leur realpath** — lien symbolique de fichier sous POSIX, jonction de dossier sous Windows où le lien de fichier demande un privilège — et exige qu'ils impriment exactement ce qu'ils impriment par leur vrai chemin ; il échoue sur les quatre avant ce correctif. Il vérifie aussi que `scripts/entree.mjs` figure bien dans `files` — le paquet énumère ses fichiers un par un, et un module oublié là arrêterait les bins publiés sur `ERR_MODULE_NOT_FOUND` chez les vingt applications.

  **Les sept outils de dépôt non publiés passent par le même garde** (`capture-screenshots`, `console-audit`, `dead-exports`, `fetch-metrics`, `probe-sites`, `promotion-candidates`, `sync-generated`). Ils fonctionnaient — on les lance par leur chemin réel, jamais par un lien — mais ils portaient le piège écrit de **trois façons différentes** : `pathToFileURL(argv[1])`, `new URL('file://' + argv[1])` (qui ne tient sous Windows que par la clause du parseur d'URL rendant sa lettre de lecteur à un « hôte » `D:`), et la comparaison de chaînes nue `argv[1] === fileURLToPath(import.meta.url)`, qui ne normalise rien du tout. Interdire ces trois orthographes laisserait passer la quatrième : le test exige donc qu'**un seul module du dépôt lise `process.argv[1]`**, celui qui est éprouvé de bout en bout. Les quatre bins restent vérifiés en vrai, derrière un lien ; les outils de dépôt s'arrêtent à ce contrôle statique, parce que les lancer coûterait un balayage du parc ou un accès réseau pour prouver la même ligne.

## 4.4.1

### Patch Changes

- a98b2dc: **`version.json` est cherché sous la base du build, et un pied de page suffit pour le sonder.** `vite-version` injecte désormais la base (`/miss-genius/`) avec la version ; `versionManifestUrl` en dérive une URL absolue — un `version.json` relatif partait à côté de la page depuis un lien profond d'une app qui route par chemin, et recevait 404 en silence. Hors `VersionProvider`, `AppVersion updates` (le défaut) sonde `version.json` une fois au montage (`checkUrl`, `checkEvery`, `fetch`) : une PWA installée ouverte sur la coquille du service worker sait qu'une version l'attend, sans câbler le fournisseur — dix-sept apps ne l'avaient pas posé. `useAppVersion(options)` porte ce sondage ; `readBuildInfo().base` est nouveau.

## 4.4.0

### Minor Changes

- beec787: **Signaler un problème avec le contexte.** Nouveau module `issue-report` : `issueReportUrl` compose l'URL de `issues/new` du dépôt avec le gabarit `bug.yml` que le dépôt `.github` du compte prête à tous, et ses champs préremplis — version et commit (lus dans ce que `vite-version` injecte), écran courant, navigateur, système, appareil, app installée (`describeEnvironment`). `AppFooter` gagne `issues` (opt-in) : un troisième lien, « Signaler un problème », en sept langues, dont l'URL est recalculée au clic. Aucune application du parc n'avait de signalement structuré.

### Patch Changes

- 9a18ece: `pwa-doctor` — nouveau défaut **`assets-hors-site`** : les scripts et feuilles
  de style liés hors du chemin du site.

  `miss-ticket-pwa` a servi une **page blanche du 03/06 au 06/09/2026**. Sa base
  de build valait `/` alors que le site vit sous `/miss-ticket-pwa/` : Vite
  écrivait `<script src="/assets/…">`, qui part de la racine de l'origine et
  répond 404. Ni JS ni CSS ne se chargeaient. Build vert, CI verte, `pwa-doctor`
  muet — et `run-doctor` était pourtant activé.

  **Muet pour une raison précise.** `sitePrefix()` déduit le chemin du site _des
  scripts eux-mêmes_ : quand ils sont faux, il se replie sur `/`, et `escapesSite`
  se désarme — exactement quand il servirait. Le nouveau contrôle juge à l'aune de
  la **canonique**, écrite par `pwaSeoPlugin` depuis l'URL publique déclarée, qui
  ne dépend pas de la base des assets.

  `htmlMarkers` expose désormais `canonicalHref` et `styles` ; `siteScope()` en
  tire le chemin. Sans canonique, le contrôle **se tait** au lieu de deviner — et
  `escapesSite` refuse d'accuser sur un préfixe inconnu.

  Relevé sur les dix-neuf sites publiés : seul `miss-ticket-pwa` était concerné,
  et il est corrigé.

## 4.3.2

### Patch Changes

- e17cfc3: `pwa-screenshots` : l'aperçu sert le build sous SA base, lue dans `dist/index.html` (`--base` pour l'imposer, `--dist` pour un autre dossier). Servi sous `/`, un build fait pour `/mister-x/` demandait ses actifs à `/mister-x/assets/…`, recevait des 404 et rendait une page blanche — les captures du squelette étaient deux rectangles blancs. Le bin refuse maintenant d'écrire une page vide, compte les 404 et sort en erreur.

## 4.3.1

### Patch Changes

- bc1a28a: `pwa-screenshots` : le script de Vite est résolu par `vite/package.json` et son champ `bin`. `vite/bin/vite.js` n'est pas exporté par le paquet, et le bin sortait en `ERR_PACKAGE_PATH_NOT_EXPORTED` à sa première exécution réelle.

## 4.3.0

### Minor Changes

- 74c606e: Les cinq actions de l'audit du design system du 06/09/2026.

  **Cinq jetons avaient des replis divergents.** `--dwc-danger` valait `#b91c1c`
  dans douze règles et `#b42318` dans quatre : une app qui ne déclare pas ses
  jetons voyait **deux rouges côte à côte**. Idem pour `success`, `info`,
  `primary-soft` (dont un repli `rgb(0 0 0 / 8%)`, noir sur noir en thème sombre)
  et `border-strong`. Le garde-fou qui devait l'empêcher s'en tenait aux replis
  sans parenthèses — il est remplacé par un lecteur à parenthèses équilibrées.

  **Douze marqueurs `data-dwc` étaient émis sans une seule règle.** Le bandeau
  « prêt hors ligne » d'`UpdatePromptBanner` sortait entièrement nu, `UpdateButton`
  et son indice aussi. Le libellé de `BottomNav` déborde désormais en points de
  suspension au lieu de pousser son voisin, et le contenu libre d'`EmptyState`
  n'est plus comprimé au centre.

  **`LoginForm` et `MfaChallenge` prennent le nom de leur titre**
  (`aria-labelledby`), comme `Sheet` et `ConfirmDialog` : un lecteur d'écran
  annonçait « formulaire » sur un écran qui n'a que ça.

  **`tone` est le mot de la famille**, `variant` la forme. `ErrorBanner` accepte
  `tone` (`severity` continue de marcher et reste l'attribut rendu), `Toast`
  accepte `tone="danger"` à côté de `"error"`. En l'écrivant, un vrai défaut est
  apparu : un `danger` tombait dans les **deux** régions vivantes — rendu et
  annoncé deux fois.

  **`Sparkline`, `BarChart` et `Gauge` ont enfin des tests** — seul composant
  visuel sans aucun, avec trois adoptants — une fiche de catalogue et une
  démonstration dans la vitrine.

- c61bb66: Les briques qui circulent : la barre basse collée, les captures du manifeste, le port de développement au catalogue, le budget à cliquet, et deux défauts connus corrigés (étape 4 d'[AMELIORATIONS.md](AMELIORATIONS.md)).
  - **`BottomNav placement="fixed"`** colle la barre au bas de la fenêtre, et **`PageContainer reserve="bottom-nav"`** réserve la place qu'elle occupe. Huit dépôts (sept apps et le squelette) recopiaient la même règle CSS avec la même réserve à côté. Défauts inchangés : rien ne bouge pour qui ne le demande pas.
  - **`pwa-screenshots`** (nouveau bin) : les deux captures du manifeste — `narrow` 540×1170 et `wide` 1280×720 — prises sur le build servi par `vite preview`, ou sur une app déjà servie (`--url`, données réelles), avec un module `--prepare` pour mettre l'écran dans l'état voulu par l'interface. Trois scripts faisaient la même chose (squelette, mister-miss-koh, showroom). **`pwaBaseOptions` lit ensuite `public/screenshots/` et déclare les entrées au manifeste, aux tailles lues dans les fichiers** : rien à écrire.
  - **`pwaBaseOptions` sans catalogue** : les couleurs du manifeste sont lues dans `src/index.css` (`--dwc-primary`, `--dwc-bg`) après l'explicite et le catalogue ; sans aucune source, un avertissement nomme les trois remèdes au lieu de laisser sortir un manifeste que Chrome refuse d'installer.
  - **`definePwaPlaywrightConfig`** : `overrides.use` complète le `use` calculé au lieu de le remplacer — le squelette perdait `baseURL` en fixant sa locale.
  - **`apps-catalog`** : `devPort` sur chaque app, unique (5201–5299 ; 1420 pour miss-ticket-pwa ; 5240 réservé au squelette), `devPortOf(id)`, `freeDevPort()` pour le générateur. `pwa-doctor` signale (info) un port déclaré qui n'est pas celui du catalogue.
  - **`pwa-bundle-budget --ratchet`** propose un budget resserré (mesure + 10 %) quand le build a maigri, et `--write` l'écrit dans `package.json` — un budget se posait un jour de surpoids et n'en bougeait plus.

## 4.2.1

### Patch Changes

- 7c42fee: `pwa-doctor` — le contrôle `liens-famille` reconnaît maintenant la coquille
  d'une application **sans routeur**.

  Trois apps du parc basculent d'écran sur un état, sans `<Routes>` ni
  `<Outlet>` : `miss-dice`, `miss-ticket-pwa`, `mister-puzzle`. Cherchée à ces
  marqueurs seuls, leur coquille n'existait pas, et le contrôle leur reprochait
  éternellement une place qu'elles tiennent. Il prend désormais aussi ce que
  l'**entrée** monte : `main.tsx` rend `<App />`, et ce composant-là est la
  coquille, routeur ou pas.

  Il suit l'**import**, pas l'export : `export default App` ne porte pas de nom
  exportable, et c'est la forme de deux des trois.

- 4e00325: Maturités du catalogue relevées au 06/09/2026. Elles décident du badge affiché
  par `FamilyApps` dans chaque application et de l'ordre de tri de la vitrine.

  | Vers       | Applications                                                                |
  | ---------- | --------------------------------------------------------------------------- |
  | **stable** | `mister-doc`, `mister-molkky`, `miss-dice`, `miss-badminton`, `mister-qowa` |
  | **beta**   | `mister-family-map`, `miss-supatool`, `miss-supaboss`, `mister-miss-koh`    |
  | **alpha**  | `miss-carbook`, `mister-footcoach`, `miss-ticket-pwa`                       |

  `mister-quota` était déjà en `alpha` : rien à changer.

  Six applications gardent la leur : `miss-contraction`, `miss-genius`,
  `miss-uwh`, `mister-cim10`, `mister-puzzle` (stable) et `miss-lookhouse` (beta).

## 4.2.0

### Minor Changes

- 4454ccd: Les gardes du parc deviennent effectifs : le docteur en CI, la spec a11y jouée, pgTAP partout, un audit sans page refusé.

  Relevé du 05/09/2026 ([AMELIORATIONS.md](AMELIORATIONS.md)) : `pwa-doctor` ne tournait que sur le squelette, une application sur vingt ; la spec `@a11y` du gabarit et du squelette n'était jamais exécutée parce que `pwa-ci.yml` ne jouait que `@critical` et que Playwright rend « No tests found » avec un code 0 ; les onze assertions pgTAP du squelette ne tournaient nulle part ; et un audit Lighthouse en `NO_FCP` passait vert sans catégorie accessibilité.
  - **`pwa-ci.yml`** : entrée `run-doctor` (opt-in en 4.x, défaut `true` à la prochaine majeure) qui lance `pwa-doctor` après le build, et `doctor-strict` ; `e2e-grep` vaut désormais `@critical|@a11y` par défaut, et **un filtre qui ne trouve aucun test fait échouer le job**. Le nom de l'artefact de rapport ne porte plus le filtre (`|` y est interdit).
  - **`pwa-lighthouse.yml`** : le rapport est relu après l'audit ; un `runtimeError` ou l'absence de score accessibilité fait échouer le job.
  - **`pwa-supabase-test.yml`** (nouveau réutilisable) : les tests pgTAP sur une pile Supabase jetable du runner, migrations depuis zéro, aucun secret — promu de `miss-lookhouse`, seule application à le faire.
  - **`pwa-pgtap`** (nouveau bin) : les mêmes fichiers joués contre la base liée, sans Docker — promu de `mister-miss-koh`, avec ses trois pièges écrits (colonne `(line)`, grants sur la table et la séquence, plan exact).
  - **`pwa-doctor`** : quatre lectures de plus — un déploiement Pages écrit à la main (sans le réutilisable, donc sans repli SPA ni `required-env`), une spec e2e que le filtre de CI ne joue jamais, l'absence de `version.json` (`versionPlugin`), et deux informations (budget sans `mainChunkKb`, accès directs à `localStorage` sans `versioned-store`). `spa-404` ne compte plus comme défaut ce que `pwa-deploy.yml@v4` ajoute au déploiement.
  - **`probe-sites`** : un lien profond qui rend le corps d'`index.html` est une coquille, quel que soit l'identifiant de l'élément racine (cim10 était un faux positif).

- 4454ccd: `LoginForm mode="otp"` : la connexion par lien, sans champ mot de passe.

  Les deux applications du parc qui ont écrit un écran de compte en septembre 2026 (miss-carbook, mister-miss-koh) passent par `signInWithOtp` ; le composant ne connaissait que le mot de passe. En mode `otp`, le formulaire ne rend qu'un champ e-mail (`autoComplete="email"`) et un bouton « Recevoir un lien », dans les sept langues du dictionnaire (`auth.otpTitle`, `auth.sendLink`) ; `onSubmit` reçoit `{ email, password: '' }` — le type ne change pas, l'appelant fait `signInWithOtp({ email, emailRedirectTo })`.

  Deux réglages sans lesquels le lien ne ramène nulle part, écrits dans la documentation du module : `flowType: 'pkce'` dès que l'application route par `#` (le flux implicite met le jeton dans le fragment, là où le routeur lit la route), et la liste d'URL autorisées du projet, qui ne contient que `http://localhost:3000` à la création.

## 4.1.0

### Minor Changes

- bce3b0e: Le catalogue connaît **dix-neuf** applications : `miss-supatool` et
  `mister-miss-koh` y entrent, avec leur palette.

  Elles consommaient le paquet depuis leur naissance sans y figurer : elles
  n'apparaissaient dans le `<FamilyApps>` d'aucune de leurs sœurs. C'est le geste
  que `create-lg-pwa-app` laisse délibérément à la main, et ces deux-là sont nées
  avant lui.

  `apps-catalog.js` et `themes.js` étant publiés, la montée est ce qui fait
  apparaître les deux nouvelles cartes chez les dix-sept autres.

- 730eea9: **Règle famille** : le lien **code source** et le lien **m'offrir un café** sont
  visibles **sur le premier écran** et **sur À propos / Réglages**. Pas l'un ou
  l'autre.

  `pwa-doctor` la vérifie (`liens-famille`), et accepte les deux façons de la
  tenir : `<AppFooter>` rendu dans la coquille **hors des `<Routes>`** — la
  réponse du socle, un seul endroit pour tous les écrans —, ou le pied de page
  rendu sur l'accueil **et** sur À propos / Réglages.

  Le contrôle dépouille les routes avant de conclure : un `<AppFooter>` écrit dans
  un `element={…}` ne vaut que pour cette route-là. Sans ce dépouillement, douze
  apps sur dix-neuf passaient à tort.

  Relevé du 05/09/2026 : **sept apps sur dix-neuf** tiennent la règle.

## 4.0.1

### Patch Changes

- f728f3e: `pwa-doctor` ne compte plus comme un défaut le commentaire qui met en garde contre ce défaut.

  Deux contrôles lisaient le fichier comme du texte plat : `secrets: inherit` dans les workflows, et `'fr-FR'` codé en dur dans les sources. Un `ci.yml` qui explique « pas de `secrets: inherit` ici » était donc signalé, et un module i18n qui documente pourquoi le parc ne doit plus figer sa locale l'était aussi. Un contrôle qu'on ne peut pas expliquer sans le déclencher pousse à ne rien expliquer.

  Les commentaires YAML (`#`), de bloc et de ligne sont retirés avant la recherche. Le motif de bloc est tempéré : la forme paresseuse enjambe les fins de commentaire et avalerait le fichier entier depuis son premier bloc de documentation.

  Les deux cas sont sortis du squelette `pwa-starter-kit`, premier consommateur écrit pour être exemplaire — c'est exactement le rôle qu'on attend de lui.

## 4.0.0

### Major Changes

- Le socle s'appelle désormais `@mister-guiiug/dev-pwa-config` — dépôt, paquet et étiquette mobile `v4`.

  Le produit a toujours été une PWA ; seul le nom du paquet disait « wpa ». Renommer un paquet npm n'est pas une redirection : c'est une nouvelle publication sous un autre nom, d'où cette majeure. Ce qui change pour une app, et rien d'autre :
  - `package.json` : `@mister-guiiug/dev-wpa-config@^3` → `@mister-guiiug/dev-pwa-config@^4` ;
  - tous les imports, `extends` et `@import` : même remplacement de nom ;
  - `.github/workflows/*.yml` : `mister-guiiug/dev-wpa-config/…@v3` → `mister-guiiug/dev-pwa-config/…@v4` — **obligatoire**, GitHub ne redirige pas les `uses:` d'un dépôt renommé (« repository not found ») ;
  - `renovate.json` : `github>mister-guiiug/dev-pwa-config//renovate/default.json`.

  L'ancien paquet reste publié en 3.34.0 et n'évoluera plus. Aucune API, aucun sous-chemin, aucun composant ne change dans cette version.

## 3.34.0

### Minor Changes

- `required-env` : le déploiement s'arrête sur une variable vide, au lieu de publier

  Le réutilisable `pwa-deploy.yml@v3` prend une entrée `required-env` — des noms
  de variables, un par ligne, qui doivent être NON VIDES après `build-env`. La
  vérification tombe **avant le pre-build** (donc avant les migrations) et avant
  le build, en nommant ce qui manque.

  `build-env` ne contrôlait que la FORME : quand `vars.VITE_X` n'existe pas, la
  ligne vaut `VITE_X=`, elle passe, et le build reçoit une chaîne vide. C'est
  ainsi qu'une app du parc est en ligne avec `apiKey: undefined`, CI verte.

  N'y lister que les variables **sans repli** : une `VITE_SENTRY_DSN` absente fait
  taire l'observabilité sans rien casser, et un garde bruyant finit désactivé.

  Le gabarit `templates/github-workflows/deploy.yml` est réécrit avec : il disait
  jusqu'ici de ranger les `VITE_*` « via `secrets` », c'est-à-dire l'inverse de la
  règle du README — Vite les copie dans le bundle, le secret n'y masque que les
  journaux de CI.

  Entrée facultative : les appelants existants ne changent pas de comportement.

- fcd7098: `pwa-doctor` relève trois écarts de plus sur les secrets et les variables :
  `secrets: inherit` dans un caller (le workflow appelé reçoit tout le trousseau),
  une `VITE_*` rangée en secret (Vite la copie dans le bundle : le secret masque
  les journaux, pas la valeur), et un `.env.example` absent ou incomplet au regard
  des `VITE_*` que le code lit. Le README porte la règle : la question n'est pas
  « est-ce sensible ? » mais « le navigateur le voit-il ? ».
- 8a17756: `SponsorProvider` : le lien de soutien se déclare une fois, et se retire

  Nouveau sous-export `react/sponsor` (`SponsorProvider`, `useSponsorUrl`), et
  `SPONSOR_HANDLE` + `sponsorUrl(handle)` au catalogue. `AppFooter` portait sa
  propre copie en dur de l'URL Buy Me a Coffee : changer le catalogue ne changeait
  pas le pied de page. Les deux composants lisent désormais la même source, avec
  trois niveaux — prop, contexte, famille — et `null` veut dire « pas de lien ».

  Aucune rupture : une app qui ne fait rien obtient exactement ce qu'elle rendait.

## 3.33.0

### Minor Changes

- 2733cc1: `react/app-header` et `react/page-container` — le troisième côté du cadre, et
  le conteneur de vue

  Le socle avait `BottomNav` et `AppFooter`. Il n'avait pas l'en-tête. Neuf
  apps en ont un — `AppHeader` (genius, supaboss, uwh, cim10), `Header` (doc,
  ticket-pwa), `TopBar` (footcoach, carbook), `Navbar` (puzzle) — dont le
  contenu est métier mais la mise en page identique : `<header>` collant, zone
  sûre iOS, fond translucide, filet, un titre, une rangée d'actions.

  **`AppHeader`** ne rend que ça, sur le contrat du `TopBar` de footcoach :
  `title` (un vrai `h1` — `mister-cim10` le rendait en `<p>` hors de l'accueil,
  et la page perdait son titre pour un lecteur d'écran), `leading`, `actions`,
  `children` sous la rangée, et le retour : un **lien** quand il a une
  destination (`backHref`, par le `linkComponent` du routeur), un **bouton**
  quand il n'a qu'une action (`onBack`), nommé « Retour » dans les sept langues
  du dictionnaire (`nav.back`) et dessiné par le nouveau rôle `back`
  d'`IconsProvider`.

  **`PageContainer`**, promu de badminton et molkky : centré, borné à un palier
  (`sm` 28 rem → `xl` 64 rem, `full`), zones sûres comprises — celle du bas
  surtout, sans laquelle le dernier bouton d'une vue colle à la barre d'onglets.

  `components.css` habille les deux ; le showroom porte leurs fiches ; la table
  d'équivalences compte `AppHeader.tsx`, `TopBar.tsx` et `PageContainer.tsx` —
  pas `Header.tsx`, qui désigne deux choses différentes selon l'app.

- 38bd4f3: La couche auth : `react/auth-provider`, `react/login-form`, `react/mfa-challenge`

  Le socle avait le **port** (`auth/index`, `auth/supabase`, `auth/mfa`,
  `auth/errors-fr`), un instantané React (`react/use-auth`) et une garde
  (`react/auth-gate`). Aucune des six apps n'avait adopté `useAuth`, et
  `CAMPAGNE.md` notait que migrer `AuthGate` entraînerait « tout le port ». Vu
  depuis les apps, il manquait trois pièces — et elles les avaient toutes
  écrites, chacune de son côté :

  | pièce                                                    | exemplaires                                      |
  | -------------------------------------------------------- | ------------------------------------------------ |
  | un contexte `signIn` / `signOut` / `session` / `loading` | uwh 161 l., footcoach 62, doc 218, lookhouse 119 |
  | un formulaire e-mail + mot de passe                      | uwh 64, footcoach 58, doc 166, lookhouse 170     |
  | un défi MFA                                              | uwh 60, doc 142                                  |

  **`AuthProvider` / `useAuthContext`** — le contrat de footcoach, le plus
  simple, rebâti sur le port : le client est créé une fois par adaptateur, les
  actions rendent `{ ok, error }` et jamais une exception, la session arrive par
  l'évènement du service. Sans adaptateur : mode local, `signed-out`, chaque
  action rend `{ ok: false, error: { code: 'local-mode' } }`.

  **`LoginForm`** — présentationnel : `onSubmit({ email, password })`, `busy`,
  `error` (une chaîne déjà traduite, dans un `role="alert"` à part), `mode`
  `signin` / `signup`, et deux emplacements pour ce qui diffère entre les apps :
  `children` (des champs de plus) et `footer` (passkey, mot de passe oublié).

  **`MfaChallenge`** — promu de mister-doc : TOTP avec le clavier numérique et
  `one-time-code`, code de secours et déconnexion **seulement** si l'appelant
  les fournit.

  Le dictionnaire gagne le groupe `auth` — quatorze libellés, sept langues.
  `components.css` habille les deux formulaires ; le showroom porte leurs
  fiches ; la table d'équivalences compte `AuthContext.tsx`, `LoginPage.tsx`,
  `LoginScreen.tsx` et `MfaChallenge.tsx`.

- 9a0dbe9: `pwa-bundle-budget` — un budget de bundle pour les seize apps

  `miss-uwh` (`check-bundle-budget.mjs`, 60 l.) additionne le poids **gzip**
  de tout le JS émis et échoue au-delà d'un total ; `mister-qowa`
  (`check-bundle.mjs`, 25 l.) borne le poids **brut** du chunk principal. Deux
  mesures pour la même intention — et le commentaire d'uwh raconte trois
  montées de version où la mesure a changé une décision. Deux apps sur seize
  l'avaient ; les quatorze autres grossissent sans le savoir.

  Un bin, comme `pwa-icons` :

  ```json
  "scripts": { "build": "tsc -b && vite build && pwa-bundle-budget" },
  "bundleBudget": { "totalGzipKb": 255, "mainChunkKb": 300 }
  ```

  Les deux mesures sont gardées, parce qu'elles ne disent pas la même chose :
  le total gzip est ce que l'utilisateur télécharge, le chunk principal ce
  qu'il attend avant le premier rendu. Le budget se lit dans `package.json` —
  il doit être relu dans une PR, pas dans un script `npm` que personne
  n'ouvre — et un budget sans aucune borne n'échoue jamais en silence : il le
  dit. Tous les dépassements sont rendus d'un coup.

  `measureBundle`, `checkBudget` et `readBudget` sont exportés et testés ; le
  script ne mesure rien quand on l'importe.

- 95df13c: `format` : les quatre règles que cinq apps réécrivaient par-dessus

  Le module est adopté — genius, uwh, lookhouse, supaboss, quota l'importent.
  Chacune garde pourtant un `format.ts` de 50 à 80 lignes, et chacune explique
  en en-tête ce qu'elle y ajoute. Quatre règles, dont une écrite deux fois :
  - **`formatSigned(value, options)`** — « + » explicite, signe moins
    typographique (U+2212, qu'`Intl` ne produit pas), et un mot pour zéro.
    `miss-uwh` (`formatSignedEuro`) et `miss-genius` (`formatDelta`) l'avaient
    chacune écrite ; elles diffèrent sur zéro — rien pour un solde nul, « = »
    pour un delta nul —, d'où `zero`. En devise (`currency`), en nombre, ou par
    un rendu injecté (`format: abs => …`).
  - **`decimals`** sur `formatNumber` et `formatCurrency` — un mot pour
    `minimumFractionDigits` + `maximumFractionDigits`. C'est le réglage du club
    qu'uwh honorait dans `formatEuro`, et que `formatCurrency` ne prenait pas.
  - **`formatPercentage(…, 'auto')`** — une décimale sous 10 %, aucune
    au-dessus : la règle de supaboss (« 7,5 % » lisible, « 42 % » sans faux
    « ,0 »). Des options en 2ᵉ place aussi : `{ decimals: 'auto' }`.
  - **`formatRelativeTime(date, { never })`** — un mot pour une date absente,
    parce qu'une mesure jamais faite n'est pas « il y a 0 seconde »
    (supaboss). Au passage, `null` et `undefined` sont une absence : l'ancienne
    forme les convertissait en 1970 et rendait « il y a 56 ans ». Les formes
    positionnelles historiques ne bougent pas.

  La date courte numérique de supaboss (`30/08/2026 16:05`) était déjà là :
  `formatDateTime(d, { dateStyle: 'short', timeStyle: 'short' })`.

- 25e88db: `id` — `createId`, `createUuid`, `isUuid`

  Le besoin le plus banal qui soit, et **deux cent cinquante sites d'appel** dans
  quatre apps : `miss-uwh` (`createId` + `createUuid`, 99), `mister-footcoach`
  (75), `bac-sable` (`newId`, 46), `miss-genius` (`createId`, 30 — la copie de
  celui d'uwh, à la lettre). Et le paquet le réécrivait lui-même : `sync-queue`
  et `react/use-offline-queue` portaient chacun leur `newId()` avec le même
  repli sur `crypto.randomUUID`. Les deux importent désormais d'ici.

  `createUuid` est celui d'uwh, le seul des quatre à avoir le repli v4
  **complet** — bits de version et de variante posés, ce qu'une colonne `uuid`
  Postgres exige. `createId(prefix)` rend `id_3f9a2c1b`. `isUuid` valide la
  forme.

  Ce qui n'est PAS promu : `genId` de footcoach (compteur + horodatage, une
  autre promesse) et `generateSecureId` de `security`, qui est un jeton
  imprévisible sans repli — son commentaire, qui évoquait `randomUUID`, était
  périmé et le dit maintenant.

- 10e3f9a: Les libellés du socle en sept langues, et `offlineMessage` sur `useActionGuard`

  `react/labels` ne portait que `fr` et `en`, et **retombait en silence sur le
  français** pour toute autre locale. Or la famille en parle sept :
  `miss-contraction` (7), `miss-dice` (6), `mister-qowa` (5), `miss-badminton`
  (3). Huit fichiers-pont dans sept apps — `AppUpdatesProvider` × 2 (le même
  fichier à 82 %), `AppLabelsProvider`, `SocleLabels`, `SocleProviders`,
  `SocleLabelsBridge`, `useNetworkGuard` × 2 — n'existaient que pour surcharger
  ce que le socle ne savait pas dire. `miss-badminton` surchargeait jusqu'au
  français « pour que le repli devienne inatteignable ».

  Les 54 libellés existent désormais en `es`, `de`, `it`, `pt` et `nl`, avec la
  terminologie déjà en production dans ces apps (« Más tarde », « Neu laden »,
  « Riprova », « Tentar novamente », « Herladen »). Le test de parité couvre les
  sept dictionnaires : une clé absente dans l'un d'eux fait échouer `npm test`.

  **`labelsFor(locale)`** : une étiquette régionale retombe sur sa langue avant
  de retomber sur le français — `pt-BR` donne du portugais, ce que
  `createI18n` peut transmettre tel quel.

  **`useActionGuard({ online: true, offlineMessage })`** : le motif « hors
  ligne » ne pouvait venir que des libellés du paquet. `mister-puzzle` et
  `mister-qowa` enveloppaient le hook dans un `useNetworkGuard` de trente à
  cinquante lignes pour lui redonner sa phrase — et puzzle, qui écrit son i18n
  à la main sans `LabelsProvider`, ne peut être servi par aucune langue de plus.
  Une prop, comme `message` sur une vérification injectée.

- 18599fc: Les petites demandes écrites dans les apps : `Badge` `size`, `useFullscreen`, `cn`

  Le tri de `GISEMENTS.md` a relevé, dans les commentaires des apps, ce que le
  socle ne leur donnait pas. Trois demandes tiennent chacune dans dix lignes :
  - **`Badge` gagne un axe de taille** — `xs` / `sm` / `md` (`md` est l'ancien
    et seul rendu). `mister-doc` gardait ses pastilles de calendrier hors du
    paquet parce que « `size="xs"` n'a pas d'équivalent : le socle n'a pas d'axe
    de taille ».
  - **`react/use-fullscreen`** — le plein écran natif : `supported`, `active`
    (suit `fullscreenchange`), `enter` / `exit` / `toggle` qui ne lèvent jamais.
    `miss-badminton` (62 l.) et `mister-molkky` (44 l.) portaient le même bouton ;
    le paquet promeut le hook, le bouton reste à l'app.
  - **`cn`** — joint des classes (chaînes, tableaux, objets `{ classe:
condition }`). `miss-genius` et `miss-uwh` en portaient la même copie de
    cinq lignes, à la lettre.

  Deux autres demandes de la même liste avaient **déjà leur réponse** dans le
  socle, et sont documentées comme telles dans `GISEMENTS.md` : le GIF dans
  `IMAGE_ACCEPTED_TYPES` est refusé par une décision écrite dans le module
  même (la liste est un plancher, on l'élargit au site d'appel), et les canaux
  temps réel orphelins sont refermés depuis 3.24.0 — le contournement de
  carbook survit à un défaut qui n'existe plus.

- 7482ff3: `pwa-doctor` — la checklist du parc, lue sur un dépôt. Un lint voit le code ;
  il ne voit pas qu'un manifeste est lié à la racine de l'origine (l'app ne
  s'installe pas), qu'un `renovate.json` étend un préréglage inexistant, qu'une
  app routée par chemin n'a pas de `404.html`. Ce bin lit le dépôt (fichiers du
  gabarit), les workflows (Lighthouse, nettoyage, keep-alive Supabase, e2e,
  `@v3`) et le build (`dist/` : manifeste sous le site, PNG 512, maskable, `id`,
  langue, icône iOS, `theme-color` par schéma, CSP, Open Graph, canonique,
  `404.html`), et rend trois verdicts — défaut, dette, info — avec le geste à
  chaque ligne. Code 1 sur un défaut ; `--strict` refuse aussi les dettes. Les
  lectures pures d'un site (`scripts/site-readers.mjs`) sont publiées avec lui.
- 42c9af9: `react/card` — `Card` et `CardHeader`, la surface que dix apps avaient

  Le socle avait `Button`, `Field`, `Badge`, `Sheet`, `Stat`… et pas de carte.
  Dix apps sur dix-sept en avaient une, aucune du paquet : `Card.tsx` dans
  `miss-genius` et `miss-uwh` — **le même fichier**, au préfixe de variable
  près (`--mg-surface` contre `--uwh-surface`) —, dans `mister-footcoach`
  (avec `CardHeader`, 23 importateurs) et `mister-qowa` ; et une classe `.card`
  écrite à la main dans six feuilles de style de plus.

  Le contrat est celui de footcoach, le plus complet : `Card` (`as`, `padding`)
  et `CardHeader` (`title`, `subtitle`, `action`, `as` pour le niveau de titre).
  `components.css` l'habille sous `[data-dwc="card"]` sur `--dwc-surface`,
  `--dwc-border`, `--dwc-radius` — exactement les variables que les copies
  nommaient chacune à sa façon.

  Une carte est une surface, pas un contrôle : l'action va dans `action`, sur
  un élément focusable, jamais en `onClick` sur le `div`. Quatre tests, une
  fiche au showroom, une entrée dans la table d'équivalences.

- 6ede81d: Repli SPA `404.html` — `spaFallbackPlugin()` et le déploiement réutilisable

  GitHub Pages n'a pas de repli SPA : rafraîchir `/miss-contraction/a-propos`,
  ou ouvrir un lien partagé, sert sa page « File not found », pas l'app. Mesuré
  le 02/09/2026 sur les sites publiés : **quatre apps à routage par chemin**
  (contraction, footcoach, badminton, family-map) étaient dans ce cas, et trois
  autres (carbook, molkky, dice) avaient chacune écrit la même correction chez
  elles — le plugin de dice et celui de molkky sont identiques à la ligne près.

  Deux réponses, pour deux chemins de déploiement :
  - **`pwa-deploy.yml`** copie `index.html` en `404.html` après le build, s'il
    manque. Les apps déployées par le workflow réutilisable sont couvertes **sans
    changer une ligne**, dès que `v3` suit cette version.
  - **`spaFallbackPlugin()`** dans `vite-pwa-base`, pour `vite preview`, un autre
    hébergeur ou un déploiement écrit à la main — et pour que carbook, molkky et
    dice retirent leur copie.

  Inoffensif pour une app qui route par `#` : GitHub ne voit jamais le chemin,
  le fichier ne sert jamais. Le service worker masquait déjà le défaut après la
  première visite ; il restait entier pour un lien ouvert à froid.

### Patch Changes

- c72903a: Le relevé d'adoption ne prend plus un fichier pour une façade parce qu'il
  importe n'importe quoi du socle : il faut qu'il importe un symbole LIBÉRATEUR
  du besoin, ou réexporte depuis le paquet. L'`AppHeader.tsx` de miss-uwh, qui
  prend `Button` au socle et reste un en-tête écrit à la main, passait pour
  adopté — avec quatorze autres copies. Le relevé passe de 19 à 34.

  Deux sondes de dépôt (non publiées) : `scripts/probe-sites.mjs` lit les sites
  publiés (manifeste, CSP, Open Graph, repli 404, poids du JS initial) ;
  `scripts/dead-exports.mjs` relève les exports que personne n'appelle. Leurs
  trouvailles du 02/09/2026 sont classées dans `PARC.md`.

- 7a9af4a: Renovate hébergé par le socle. Aucun des dix-huit dépôts n'avait jamais reçu
  une PR de Renovate : treize apps étendaient un préréglage dans un dépôt
  `.github` qui n'existe pas, et l'application n'était pas installée. Le
  préréglage vit désormais dans `renovate/default.json` (les apps l'étendent par
  `github>mister-guiiug/dev-wpa-config//renovate/default.json`), et
  `.github/workflows/renovate.yml` fait tourner Renovate auto-hébergé le samedi
  matin sur tous les dépôts du compte qui portent une configuration — jamais le
  miroir `mister-family-map`. Il faut un secret `RENOVATE_TOKEN` ; sans lui le
  workflow le dit et s'arrête.
- 8c6194b: Trois workflows réutilisables de plus — `cleanup-runs`, `pwa-supabase-migrate`, `pwa-worker-deploy`

  `.github/workflows` est le dossier le plus recopié de la famille, et le mieux
  outillé pour ne pas l'être : `pwa-ci`, `pwa-deploy`, `pwa-lighthouse` sont
  appelables et adoptés partout. Restaient trois trous, mesurés le 02/09/2026 :
  - **`cleanup-runs.yml` — 73 lignes, douze copies identiques.** Le socle avait
    le même fichier, mais en `workflow_dispatch` seulement : chaque dépôt devait
    l'héberger. Il déclare `workflow_call` ; une copie tombe à dix lignes. Les
    entrées passent par `env:` au lieu d'être interpolées dans le JavaScript.
  - **`pwa-supabase-migrate.yml` — quatre copies, 35 à 143 lignes**
    (lookhouse, uwh, doc, carbook) autour de la même paire `supabase link` +
    `supabase db push`, avec la même concurrence « on ne coupe pas une migration
    en vol ». Une fois, avec le déploiement optionnel des Edge Functions.
  - **`pwa-worker-deploy.yml` — deux copies** (genius, supaboss) du même
    `wrangler deploy`, avec la même décision : sans secret Cloudflare, on
    n'échoue pas, le Worker est optionnel.

  Et un rappel que le README ne portait pas : **`pwa-supabase-keepalive.yml`
  existait, réutilisable, et aucune des huit apps Supabase ne l'appelait** —
  `miss-carbook` dort depuis le 29/08 et ne se déploie plus. Il figure
  désormais dans la table des workflows, à côté de la migration.

  `test/workflows.test.mjs` verrouille ce qu'un appelant est en droit
  d'attendre : `workflow_call` déclaré, actions référencées par `@v3` (un
  chemin relatif vise le checkout de l'appelant), jamais `secrets: inherit`,
  et le `404.html` du déploiement Pages écrit entre le build et l'artefact.

  Outillage de la famille, hors paquet npm : les apps le reçoivent quand `v3`
  suit cette version.

## 3.32.1

### Patch Changes

- 602cfb9: `apply-rulesets` n'assemble plus de ligne de commande

  CodeQL le signalait depuis le 24/08 (`js/indirect-command-line-injection`,
  alerte 8, gravité moyenne) : le nom de dépôt venu de `process.argv` descendait
  jusqu'à `execSync`, en traversant une chaîne de commande.

  ```
  node scripts/apply-rulesets.mjs 'x; commande'
  ```

  `execSync` reçoit une ligne de commande, donc un interpréteur : tout ce qui s'y
  retrouve peut en sortir. `execFileSync` prend un exécutable et un **tableau**
  d'arguments, passés tels quels au processus — il n'y a plus de chaîne à
  découper, donc plus rien à échapper. **La classe entière de défaut disparaît**,
  pas seulement ce cas-ci.

  L'outil valide en outre son argument contre le catalogue. Ce n'est pas la
  correction — c'en est une seconde, utile à autre chose : une faute de frappe
  partait jusqu'ici en requête et rendait un 404 attrapé par le `try`, donc un
  `✗` au milieu d'une sortie verte. C'est exactement la panne que l'en-tête du
  script raconte — `miss-ticket` pour `miss-ticket-pwa` — et elle laissait croire
  un ruleset appliqué.

  Outillage de développement du dépôt : rien de publié ne change.

- 5e8f896: ESLint ignore `.claude/worktrees`

  Un agent lancé en `isolation: worktree` checkoute **l'arbre entier du dépôt**
  sous `.claude/worktrees/<nom>/`. Personne ne le voit : git masque le dossier
  par `.git/info/exclude`, donc `git status` reste vide. ESLint, lui, ne lit pas
  `.gitignore` — il descend dedans et lint la copie.

  Le résultat est un angle mort exact :

  ```
  $ git status          # rien à signaler
  $ npm run lint        # ✖ 65 problems (47 errors, 18 warnings)
  ```

  Sur `miss-contraction`, **les 47 erreurs venaient toutes de la copie** : son
  propre code en avait zéro. On cherche longtemps un défaut dans du code qu'on ne
  lit pas. Quatre dépôts de la famille en traînaient cinq, pour 2,3 Go.

  L'ignore est étroit à dessein. `.claude` en entier couperait aussi ce qu'un
  dépôt y écrit à la main et versionne — `launch.json`, `skills/` — alors que
  seul `worktrees` est engendré par la machine. `test/configs.test.mjs` le
  vérifie par l'API d'ESLint, à travers `eslint-react` (la seule config que les
  apps importent), et refuse un ignore qui déborderait.

  Prettier n'a pas besoin de ce correctif : depuis la 3.x il honore `.gitignore`.
  Une ligne `.claude/worktrees/` **versionnée** dans le `.gitignore` de chaque
  dépôt le couvre, et rend au passage visible ce que `.git/info/exclude` cachait.

- 966a5b0: `apply-rulesets` exigeait un check qui n'existe pas

  Trois défauts, trouvés en relevant les `check-runs` réels des dix-neuf dépôts
  avant d'appliquer quoi que ce soit.

  **Le préfixe `ci / ` manquait.** Les seize apps appellent le workflow
  réutilisable depuis un job nommé `ci` : GitHub enregistre donc
  `ci / Format · Lint · Type · Test · Build`. Le script exigeait
  `Format · Lint · Type · Test · Build` tout court — un contexte qui n'est jamais
  rapporté sous ce nom. Appliqué tel quel, il aurait **gelé toutes les PR des
  seize apps**, sans recours autre que modifier le ruleset. C'est exactement la
  panne que l'en-tête du script décrit, et qu'il portait encore.

  **`mister-family-map` est un MIROIR.** `npm run mirror` y fait littéralement
  `git push --force <remote> refs/heads/main:refs/heads/main`. Le ruleset
  standard le casserait deux fois : `non_fast_forward` refuse le forçage, la
  règle `pull_request` refuse le push direct. Il ne reçoit donc plus que la règle
  `deletion` — la relecture a lieu sur sa source, `bac-sable`.

  **`mister-quota` a sa propre CI.** Une matrice Node (`20.x`, `22.x`), et un job
  `package desktop` conditionné à `refs/tags/v*`, donc jamais exécuté sur une PR.
  Exiger celui-là aurait produit le même gel.

  `.github` est retiré de la liste : le dépôt n'existe pas (404), et son entrée
  produisait une croix avalée par le `try` — au milieu d'une sortie verte.

  Outillage de développement du dépôt : rien de publié ne change.

- a0e80b6: `apply-rulesets` : contournement admin, à travers une PR seulement

  Le ruleset s'appliquait à tout le monde, administrateurs compris — aucune PR ne
  pouvait être fusionnée tant qu'un check restait en attente ou qu'un fil de
  discussion ouvert par un robot de relecture n'était pas résolu.

  Le rôle admin peut désormais contourner, avec `bypass_mode: 'pull_request'` et
  non `'always'`. Les deux ne rendent pas la même chose :
  - `always` — le porteur peut aussi **pousser directement sur `main`**. C'est
    précisément le trou que ce ruleset existe pour fermer.
  - `pull_request` — tout continue de passer par une PR ; le porteur peut en
    revanche fusionner sans attendre.

  Le commentaire de la règle dit ce que le ruleset garantit : « qu'aucun commit
  n'atterrit sur `main` sans passer par une PR ». Le mode `pull_request` préserve
  exactement cette garantie, et ne lève que la gêne.

  Le miroir n'en reçoit pas : sa seule règle est `deletion`, et un contournement
  n'y servirait qu'à supprimer `main`.

## 3.32.0

### Minor Changes

- 7ae05eb: `AppFooter` gagne `after`, et `linkComponent` cesse d'interdire ce qu'il recommande

  **Les deux corrections viennent d'une migration réelle**, pas d'une revue.

  **`after` — le troisième emplacement.** La 3.31.0 ajoutait `children` et
  `links` en pensant couvrir le pied de page de miss-contraction, son tableau de
  besoins à l'appui. La migration a buté sur le quatrième élément : son numéro
  n'est pas `version` mais `deploymentVersion`, de la forme `1.2.3+1756…`, et
  `AppVersion` passe par `formatVersion`, qui **supprime le `+buildId`**. Or
  c'est lui, et lui seul, qui permet de vérifier qu'un déploiement a pris — sans
  lui, deux bundles différents affichent la même chaîne.

  `version` n'était donc pas un remplacement, et aucune combinaison de `children`
  et `links` ne place un paragraphe **en dernier** ; un `order` CSS aurait menti à
  l'ordre de lecture. `after` rend sous les liens et le numéro.

  Deux emplacements conçus depuis un tableau de besoins en couvraient trois sur
  quatre. C'est en migrant qu'on l'a su.

  **`linkComponent` était typé `ComponentType<Record<string, unknown>>`**, qui
  refuse tout composant à prop obligatoire — donc précisément le `Link` de
  react-router et son `to`, l'usage que sa propre documentation recommande.
  **Cinq apps portaient la même conversion**, avec le même commentaire : « c'est
  l'usage documenté du socle ». Un type qui interdit ce que sa documentation
  recommande est un défaut du type. Il devient `ComponentType<any>`, et les cinq
  casts peuvent partir.

  Aucun changement de comportement : `after` est optionnel, et l'élargissement
  d'un type n'invalide aucun appel existant.

## 3.31.0

### Minor Changes

- 7eb2cc2: `AppFooter` et `BottomNav` : répondre aux deux refus argumentés

  Deux apps de la famille refusaient de migrer, et **avaient écrit pourquoi dans
  leur propre fichier**. Ce sont les deux dernières dettes du relevé, et les deux
  seules argumentées. Leurs demandes sont ici.

  **`AppFooter` gagne `children` et `links`.** L'en-tête de
  `miss-contraction/src/react/components/layout/AppFooter.tsx` dresse le tableau :
  sur ses quatre éléments, le pied de page du socle n'en couvrait qu'un.
  - `children`, rendu EN PREMIER — l'avertissement médical n'avait aucun
    emplacement. Le remplacer l'aurait sorti du repère de pied de page, et
    l'imbriquer était interdit (`<footer>` ne peut pas descendre d'un `<footer>`).
    Sur une app qu'on ouvre pendant un accouchement, « cet outil ne remplace pas
    un avis médical » n'est pas décoratif : c'était un blocage complet.
  - `links` — son lien « À propos » est un `Link` de routeur vers `/a-propos`,
    quand `repoUrl` rend un `<a target=_blank>` vers GitHub. Ce composant ne
    dépend d'aucun routeur et ne peut pas en fabriquer un, mais il peut en
    accueillir.

  **`BottomNav` gagne `trailing` et `item.className`.** La dernière ligne de son
  `BottomNav.tsx` est une demande textuelle : « À DEMANDER AU SOCLE si la
  migration doit un jour aboutir : un emplacement libre en fin de barre
  (`trailing`), et une accroche d'habillage par élément. »
  - `trailing` — sa cinquième cellule n'est pas une destination : c'est un
    `<button>` qui ouvre le tiroir de l'app. Le bouton « Plus » interne lui
    ressemble mais fait autre chose (il déplie _son_ tiroir d'onglets en
    surnombre) : même balisage, autre mécanique.
  - `item.className` — son appel maternité est un bouton d'action, pas un onglet.
    `key` ne descend pas dans le DOM, et un sélecteur sur le `href` ne tiendrait
    pas : les chemins sont traduits dans sept langues.

  Les quatre ajouts sont **additifs** : les six apps qui importent déjà ces
  composants ne changent pas d'un pixel, et un test l'exige pour chacun. Sept
  tests neufs, quatre garanties vérifiées par mutation.

### Patch Changes

- 81f86fe: Le plus gros doublon du parc n'était pas compté

  `testing/pwa-register.js` annonce dans son en-tête, depuis sa promotion, qu'il
  répond au **plus gros doublon du parc** : douze dépôts portaient ce double de
  `virtual:pwa-register` écrit à la main, sous trois noms de fichier différents.

  `EQUIVALENTS` n'avait aucune ligne pour lui. La plus grosse duplication connue
  du dépôt n'a donc jamais figuré dans le chiffre qu'on publie.

  **Il n'a pas été trouvé à la main.** `scripts/adoption-candidates.mjs`, ajouté
  ici, compare ce que les apps _déclarent_ à ce que le paquet _exporte_ — et l'a
  sorti en tête, avec neuf apps. La table est écrite à la main, entrée par
  entrée ; c'est sa force et c'est son plafond : vingt-six besoins pour cent
  trente-huit sous-chemins. Ce qu'elle ignore, personne ne le voit.

  L'outil sort du bruit par construction — `CATEGORIES` y apparaît pour le
  tableau de score du yahtzee de miss-dice. Sa sortie est une liste de choses à
  aller lire, pas un relevé.

  **Et le défaut n°1 survivait dans le README.** `adoptionTable` cherchait un
  symbole portant le _nom du besoin_ : dix des vingt-sept clés n'étant le nom
  d'aucun export, leur colonne « Importé par » affichait zéro par construction.
  `testing/pwa-register` s'annonçait `0 / 17` alors que cinq apps importent
  `swStub` — cinq migrations réussies, affichées comme n'existant pas, dans le
  document qui sert à convaincre. Deux autres lignes étaient fausses au passage :
  `useTheme` (2 → 10) et `applyUpdate` (4 → 8).

  Une règle d'acquittement ne vaut que si tout ce qui la lit l'applique.

  La dette passe de 2 à **11**, et c'est le but : elle était fausse à 2.

  Rien de publié ne change : outillage de développement du dépôt.

- 19819cc: Relevé d'adoption : trois des cinq dettes restantes n'existaient pas

  Le relevé annonçait cinq doublons. En les ouvrant un par un, **trois étaient
  des artefacts de l'instrument** — et l'un d'eux révèle un défaut qui pouvait
  aussi mentir dans l'autre sens.

  **`.claude` n'était pas ignoré.** Le balayage descendait dans les worktrees
  d'agent : 98 fichiers source sous `miss-contraction/.claude`, 298 sous
  `mister-footcoach`, 116 sous `mister-qowa` — du code de branches non
  fusionnées. miss-contraction était comptée en dette sur `useI18n` pour un
  `src/hooks/useI18n.ts` qui n'existe que là, donc dans aucune version de l'app.
  Le tort symétrique est le dangereux : un worktree qui importe le paquet
  ACQUITTE un besoin que `main` ne couvre pas. Vérifié — aucune app n'était dans
  ce cas ce jour-là, mais rien ne l'en empêchait.

  **`storage.ts` était devenu cent pour cent faux positifs.** La ligne était déjà
  signalée comme la plus faible de la table, « conservée pour le vrai positif ».
  Ce vrai positif était mister-cim10 — et il a migré. Restaient un adaptateur
  `Storage` pour `zustand/persist` (mister-molkky) et de la persistance métier
  (miss-contraction), ni l'un ni l'autre n'étant une sauvegarde.

  La supprimer aurait perdu le rappel. Le besoin `backup` se détecte désormais
  par ce que l'app **déclare** (`exports: ['createBackup', …]`) plutôt que par le
  nom de ses fichiers : zéro détection sur le parc — le même chiffre que la
  suppression, sans jeter ce qu'elle jetait. C'est la leçon des trois homonymes
  (`Navbar.tsx`, `theme.ts`, `storage.ts`) appliquée au lieu d'être seulement
  écrite.

  **Les formes d'import : sept modules passaient pour morts.** Le relevé ne
  connaissait que l'import nommé et le `@import` CSS. Or la couche outillage ne
  s'importe presque jamais comme ça — un `prettier.config` réexporte, un
  `setup.ts` importe pour l'effet de bord, un `tsconfig` hérite en JSON. Sept
  sous-chemins étaient comptés à ZÉRO consommateur :

  | sous-chemin           | vrai compte | forme                     |
  | --------------------- | ----------- | ------------------------- |
  | `/prettier`           | 16 / 17     | `export { default } from` |
  | `/eslint-react`       | 16 / 17     | réexportation             |
  | `/vitest-setup`       | 15 / 17     | `import '…'`              |
  | `/tsconfig-app-react` | 15 / 17     | `"extends"`               |
  | `/tsconfig-node`      | 15 / 17     | `"extends"`               |
  | `/lint-staged`        | 14 / 17     | réexportation             |
  | `/commitlint`         | 3 / 17      | réexportation             |

  Le README affirmait « la couche outillage est adoptée » : c'était vrai, et
  l'instrument affichait zéro. Un module qu'on ne sait pas mesurer passe pour
  mort — et c'est ce chiffre qui décide quoi promouvoir ensuite.

  La lecture des `tsconfig` est ancrée sur `extends`, pas sur le nom du paquet :
  `miss-dice` le cite deux fois dans des **commentaires** (« Inlined from … »),
  ayant recopié le contenu au lieu de l'étendre. Le compter serait exactement
  l'inverse de la vérité.

  Le balayage vit maintenant dans `scripts/adoption-scan.mjs`, testable — comme
  `adoption-equivalents.mjs` et `migrate-plan.mjs` avant lui. Les trois défauts
  corrigés ici vivaient dans du code que rien ne pouvait exercer.

  Rien de publié ne change : outillage de développement du dépôt.

- c761c3c: « Forcer la mise à jour » pouvait emmener chez la voisine, et casser les quinze autres

  Défaut signalé en usage : « si on ouvre plusieurs apps et qu'on clique sur
  forcer la mise à jour, des fois on bascule sur la page d'accueil d'une **autre
  app** que celle en cours ».

  **La cause tient en une ligne de spécification.** Les seize apps de la famille
  sont publiées sous `https://mister-guiiug.github.io/<app>/` — **une seule
  origine**. Or `getRegistrations()` et `caches.keys()` portent sur l'origine, pas
  sur l'application : depuis miss-dice, on voit les service workers et les caches
  des quinze autres, et on peut les détruire.

  Trois conséquences, toutes reproduites par des tests avant d'être corrigées.

  **1. On naviguait chez la voisine.** `controllingScope` finissait par
  `couvrantes[0] ?? scopes[0]`. Quand aucune portée ne couvre la page — le worker
  n'est pas encore installé, ou une voisine vient de le désinscrire — la seconde
  branche rendait une registration **arbitraire** de l'origine. `applyUpdate`
  naviguait alors vers `bustedUrl(portée d'une autre app)`. Le test rend
  littéralement `https://exemple.test/miss-carbook/?_t=…` depuis une page de
  miss-dice. Ne rien trouver rend maintenant `''`, et on reste chez soi.

  **2. On désinscrivait toute l'origine.** « Désinscrit tous les service
  workers » voulait dire _ceux des seize apps_. Réinitialiser miss-dice emportait
  la capacité hors ligne des quinze autres, en silence — et c'est ce qui produit
  ensuite la situation du point 1 chez la voisine. Seules les registrations qui
  couvrent la page courante sont désinscrites.

  **3. On effaçait le précache des voisines.** Workbox nomme ses caches
  `workbox-precache-v2-<portée>` et sa propre routine de nettoyage filtre sur
  `self.registration.scope` ; ce module ne le faisait pas. Tout cache dont le nom
  porte la portée d'une voisine est désormais épargné.

  **Le doute profite à la désinscription.** Une portée illisible ne prouve pas
  qu'on a affaire à une autre app, seulement qu'on ne sait pas — on n'épargne que
  ce qu'on peut prouver étranger. Laisser en place un worker qu'on n'a pas su
  lire rendrait au bouton le défaut qu'il existe pour corriger.

  Aucun changement d'API. Cinq tests neufs, quatre garanties vérifiées par
  mutation.

## 3.30.0

### Minor Changes

- 80b9172: `migrate-consumers` — l'outil qui écrit dans les dix-sept dépôts faisait deux
  choses qu'on ne lui demandait pas.

  **Il proposait de modifier un miroir.** `mister-family-map` est publié à la main
  depuis `elowner-ax/bac-sable` ; une PR y est interdite. L'auto-découverte le
  trouvait pourtant, puisqu'il déclare bien le paquet — et lancé avec `--write`,
  le script y écrivait une modification qu'un `npm run mirror` suivant aurait
  **écrasée en silence**, donc sans que personne ne la voie jamais.

  **Il alignait les peerDependencies sans qu'on le demande.** Anodin tant que le
  parc est homogène — il ne l'est pas. Sur `mister-quota`, seule app Electron et
  restée en arrière, « aligner le plancher du socle » proposait **cinq montées
  majeures** : React 18→19, Vite 5→8, TypeScript 5→6, Vitest 2→4, ESLint 8→9.
  Une migration de cadre complète, dans le même geste, et sans la nommer. C'est
  désormais `--peers`, un drapeau explicite.

  Les deux défauts ont la même forme : un outil qui fait PLUS que demandé, dans
  un geste qu'on croit sûr.

  La décision passe dans `scripts/migrate-plan.mjs` — le script est un outil dont
  le point d'entrée balaie les dossiers frères dès qu'on le charge, ce qu'il
  décide est de la donnée. Même séparation que `adoption-equivalents.mjs`, et
  c'est ce qui rend les deux gardes testables : elles sont vérifiées par mutation.

  ***

  **Note sur le numéro de version.** Ce changement porte sur de l'outillage de
  développement, absent de `files` et donc non publié : `patch` aurait suffi.
  Le `minor` est un choix délibéré, pour marquer que le comportement PAR DÉFAUT
  de `migrate-consumers` change — les `peerDependencies` ne suivent plus sans
  qu'on le demande. Quiconque relançait ce script en confiance doit le savoir.

### Patch Changes

- e603b97: La clé `'mc-theme'` revient dans la liste des clés de thème : elle était
  **valide**, et la correction de la 3.29.0 l'avait retirée à tort.

  `'mc-theme'` (tiret) est la clé de `miss-carbook` depuis avril 2026
  (`const KEY = 'mc-theme'`), et elle figure encore dans son `legacyKeys`.
  `'mc_theme'` (souligné) est celle de `miss-contraction`. **Deux apps, deux clés
  qui ne diffèrent que d'un caractère** — la première a été prise pour une
  coquille de la seconde.

  La liste en compte donc neuf, pas huit.

  L'erreur mérite d'être gardée parce qu'elle n'a pas la forme qu'on croyait. Le
  premier passage avait recopié une valeur sans la vérifier ; le second l'a
  « corrigée » sans la vérifier non plus, sur la foi d'un rapport de migration, et
  a supprimé une donnée juste. **Une valeur mesurée ne se corrige qu'en relisant
  la source.**

## 3.29.0

### Minor Changes

- e5e6964: **`vitest-setup` ne mocke plus `virtual:pwa-register` du tout.** La 3.28.0 avait
  rendu ce mock conditionnel — il tentait le module réel avant de retomber sur un
  stub muet — ce qui suffisait à débloquer les apps mais laissait la cause en
  place. Le repli n'était pas seulement inutile : il était **inatteignable**.

  Un `vi.mock` agit à l'exécution ; un module source qui écrit
  `import { registerSW } from 'virtual:pwa-register'` est refusé bien avant, à la
  **transformation** (`Failed to resolve import "virtual:pwa-register"`), ce
  module virtuel n'existant que dans un build servi par vite-plugin-pwa. Pour que
  la fabrique du mock soit seulement appelée, il faut donc que le spécificateur se
  résolve — c'est-à-dire qu'un `resolve.alias` le désigne — et dans ce cas
  `importOriginal()` réussit toujours. La branche muette ne pouvait s'exécuter que
  si le double lui-même levait à l'évaluation, où elle aurait **masqué** l'erreur.

  Ce qu'il faisait, en revanche, était réel : une fois `pwaRegisterAlias` posé, le
  spécificateur désigne le FICHIER `testing/pwa-register`, et le mock l'écrasait
  (`No "swStub" export is defined on the "virtual:pwa-register" mock`). Suivre la
  documentation rendait la fonctionnalité documentée inutilisable, et l'app
  retombait sur le faux témoin muet que ce double existe pour supprimer. Relevé
  par `mister-molkky` (#18), `miss-badminton` (#19) et `miss-dice` (#9), qui ont
  tous dû écrire un `vi.unmock('virtual:pwa-register')` en tête de chaque fichier
  de test. **Ce contournement peut être supprimé.**

  **Rien ne régresse dans le parc**, et c'est vérifié plutôt que supposé.
  Quinze des dix-sept apps posent l'alias : pour elles le mock n'était déjà plus
  qu'un passe-plat. Les deux autres ne peuvent pas en dépendre — `miss-lookhouse`
  n'importe jamais le module virtuel, et le seul importateur de `miss-contraction`
  (`src/main.tsx`) n'est atteint par aucun test. Une épreuve sous Vitest 4 donne
  les quatre cases : **avec** alias, les tests passent avec comme sans le mock
  (liaison vivante de `registerSW` comprise, donc `swStub.reset()` continue de
  renouveler l'identité) ; **sans** alias, ils échouent à la résolution dans les
  deux cas, avec le même message.

  `virtual:pwa-register/react` garde son mock : `pwaRegisterAlias` le capte aussi
  (les alias Vite s'appliquent par préfixe) mais le mène à un chemin inexistant,
  donc il n'écrase rien. C'est exactement la règle que verrouille le nouveau test
  de `test/pwa-register-stub.test.mjs` — non pas « pas de mock », mais « aucun
  mock dont l'alias fasse un fichier QUI EXISTE ». Il relève les appels réellement
  enregistrés en chargeant `vitest-setup` avec un faux `vitest`, plutôt que de
  relire le source, et il échoue bien dès qu'on remet l'ancien mock.

### Patch Changes

- 7a3cc22: `Button` et `useActionGuard` composent enfin.

  `useActionGuard` rend `disabledProps: { 'aria-disabled': true }` — c'est le
  motif que son en-tête documente. `ButtonProps` **retirait** `aria-disabled` de
  son type, au motif que `loading` le pose. Les deux modules du paquet ne
  composaient donc pas, et `mister-doc` (#45) a dû retomber sur `disabled` natif,
  qui retire le bouton du parcours clavier et empêche donc de **découvrir** le
  motif du blocage — exactement ce que le hook existe pour éviter.

  Pire, l'habillage suivait la même faille : `components.css` ne stylait que
  `:disabled`. Un bouton gardé avait donc **l'air actif tout en étant inerte**,
  le pire des deux mondes. C'est ce qui a fait retomber `bac-sable` (#23) sur
  `disabled` natif à son tour.

  Les deux raisons de bloquer se cumulent maintenant : le clic est neutralisé
  dans les deux cas, le focus est conservé dans les deux cas, et les deux sont
  habillées pareil — y compris dans le bloc de contraste forcé, où l'opacité ne
  signifie rien et où `GrayText` est le signal attendu.

- 90e9d3c: La liste des clés de thème de la famille était **fausse**, et c'est celle qu'on
  recopie dans `legacyKeys`.

  `theme-boot` et `react/use-theme` annonçaient tous deux `'mc-theme'` avec un
  **tiret**, là où `miss-contraction` écrit `'mc_theme'` avec un **souligné**. Une
  migration qui s'y serait fiée aurait posé un `legacyKeys` inopérant et perdu la
  préférence de chaque utilisatrice — exactement le bug que ces deux paragraphes
  existent pour empêcher.

  Il manquait aussi `'mb_theme'` et `'mm_theme'` : la mesure annonçait six clés,
  il y en a **huit**.

  Relevé en migrant `miss-contraction` (#26), qui a lu son propre code plutôt que
  la liste. Une liste de valeurs mesurées se revérifie quand on s'en sert : c'est
  de la donnée, pas de la prose.

- 5d1675d: Deux défauts que l'adoption du hors-connexion par trois apps a fait tomber le
  même jour.

  **`useActionGuard` gardait un motif figé.** Sa mémoïsation porte sur une
  signature du contenu de `checks` — parce qu'ils arrivent en littéral, donc avec
  une identité neuve à chaque rendu. Mais cette signature ne retenait que
  `[code, blocked]` : **`message` en était absent**. Une app dont les motifs
  suivent la langue sans passer par `LabelsProvider` gardait donc le texte de la
  langue précédente, indéfiniment — même `code`, même `blocked`, donc aucun
  recalcul.

  `mister-qowa`, `mister-molkky` et `mister-puzzle` l'ont contourné le même jour,
  deux d'entre elles en recalculant le motif hors du hook. Un contournement que
  trois apps trouvent séparément est un défaut du paquet, pas une particularité
  de chacune. Le test le reproduit **au re-rendu du même composant** : un montage
  neuf repart avec une mémoïsation vide et ne prouverait rien.

  **`ConnectionBanner` désalignait une icône.** `components.css` le posait en
  `display: block` avec `text-align: center`. Or son `label` accepte un nœud
  React, et la copie dont il est promu y passait une icône **suivie** d'un texte :
  l'icône se posait sur la ligne de base, et l'app devait remettre un
  `flex items-center justify-center gap-2` par-dessus. Il est désormais centré en
  `flex` — pour un enfant textuel unique, le cas de toutes les autres apps, le
  rendu est identique.

- ecd0d1d: `web-vitals` — l'en-tête affirmait une panne qui n'existait pas, et cette
  affirmation servait de justification d'adoption.

  Il écrivait qu'`onFID` avait été « RETIRÉ en v4.0 », que l'appel levait un
  `TypeError: onFID is not a function`, et que les quatre apps concernées
  « croient mesurer cinq métriques, en mesurent UNE ».

  **C'est faux.** `onFID` a été **déprécié** en v4 et retiré en **v5.0.0** ; les
  quatre verrous résolvent `web-vitals@4.2.4`, qui l'exporte toujours. Vérifié
  deux fois en migrant `mister-cim10` (#29) — `typeof onFID === 'function'` sous
  Node, et en rejouant la séquence exacte dans un navigateur :
  `registered: ['CLS','FID','FCP','LCP','TTFB']`, `threw: null`.

  **Le vrai défaut était ailleurs**, et il ne se voyait pas dans les imports. Le
  `getRating` de ces copies porte un `case 'CLS'` puis un `default: return 'good'`
  : **quatre métriques sur cinq étaient notées « bonnes » quelle que soit leur
  valeur**, un LCP à dix secondes compris. Une mesure fausse coûte plus qu'une
  mesure absente, parce qu'on s'y fie.

  Le remplacement `onFID` → `onINP` reste juste — FID est sortie des Core Web
  Vitals en mars 2024, et ces copies ne relevaient jamais INP. C'est son motif qui
  était faux. `CAMPAGNE.md` et la table des exports du README sont corrigés en
  conséquence : l'erreur y avait été recopiée.

## 3.28.0

### Minor Changes

- 73aae28: Deux défauts que la migration `sw-update` de six apps a fait tomber. Tous deux
  rendaient MUET quelque chose qui devait parler.

  **Le mode `autoUpdate` n'avait aucune histoire — trois apps sur dix-sept y
  sont.** `vite-plugin-pwa` se coupe en deux sur `registerType` : la branche
  `prompt` est le **seul** appelant d'`onNeedRefresh`, la branche `auto` n'appelle
  qu'`onNeedReload`. `connect()` ne passait pas ce dernier, si bien qu'en
  `autoUpdate` le bandeau du paquet ne pouvait **jamais** s'allumer : une app qui
  adoptait `UpdatePromptBanner` y posait un composant invisible.

  Le fournir change en outre ce que fait le plugin — sa documentation dit « useful
  to fully control the reload flow » : sans rappel il recharge seul, avec il rend
  la main. C'est le seul moyen de différer un rechargement qui tomberait au
  mauvais moment ; `miss-contraction`, qu'on utilise pendant un accouchement, est
  exactement dans ce cas. Le relais reste **optionnel** (`?.`), sans quoi le
  simple fait de passer par ce paquet désactiverait le rechargement automatique
  pour tout le monde — c'est ce que le second test verrouille.

  **Le double de test muet écrasait le pilotable.** `vitest-setup` posait un
  `vi.mock('virtual:pwa-register')` inconditionnel, résolu **à travers** le
  `resolve.alias` que la documentation de `testing/pwa-register` prescrit : les
  deux désignaient le même module, et le muet gagnait. Une app qui suivait la doc
  à la lettre obtenait donc `No "swStub" export is defined on the
"virtual:pwa-register" mock`, puis retombait sur le faux témoin que ce double
  existe pour supprimer. Relevé par `mister-molkky` (#18), qui a dû ajouter un
  `vi.unmock` dans chaque fichier de test.

  La fabrique tente désormais le module réel d'abord : s'il se résout, c'est qu'un
  alias le désigne et on le rend tel quel ; sinon on retombe sur le muet, qui
  reste le bon défaut pour une app qui ne teste pas son bandeau. **Vérifié de bout
  en bout** sur la suite de `mister-molkky` — ses quatre tests passent sans le
  `vi.unmock`, et échouent sur le message d'origine dès qu'on remet l'ancienne
  version.

### Patch Changes

- 601a20c: Deux choses que ce paquet affirmait et que `vite-plugin-pwa` contredit. Les
  deux ont été trouvées en migrant, pas en relisant.

  **`onRegistered` était mort, et silencieusement.** Le plugin écrit
  `if (onRegisteredSW) onRegisteredSW(…); else onRegistered?.(…)` — or `connect()`
  lui passait **toujours** un `onRegisteredSW`. Le rappel déprécié n'avait donc
  aucune chance d'être appelé, et le relais ajouté pour lui ne servait à rien :
  une app qui migrait son `onRegistered` vers ce hook perdait sa journalisation
  d'enregistrement sans un mot. La règle du plugin est désormais reproduite un
  cran plus haut — le moderne s'il est fourni, l'ancien sinon, jamais les deux.
  Vérifié par mutation.

  **Le motif `registerSW={import.meta.env.PROD ? registerSW : undefined}` ne
  protège de rien, et le README ne le recommande plus.** En développement,
  `vite-plugin-pwa` sert déjà un patron **entièrement inerte**
  (`dist/client/dev/register.js` : `registerSW()` rend une fonction asynchrone
  vide, rien n'est enregistré), sauf si l'app active `devOptions` — ce qu'aucune
  app du parc ne fait.

  Et il nuit : **Vitest pose `PROD` à faux**, donc le câblage réel devient
  intestable. Deux apps ont dû intercaler un composant qui reprend `registerSW`
  en prop pour contourner un garde superflu. La page dit maintenant de ne pas le
  poser, et pourquoi.

## 3.27.0

### Minor Changes

- 5e4a628: `update-prompt-banner` / `vitest-base` — la seconde sortie, le « prêt hors
  ligne », et l'alias que dix dépôts recopiaient.

  Une relecture des trois adoptions du bandeau (miss-carbook #17, miss-genius #14,
  mister-puzzle #16) a listé cinq manques. **Deux étaient déjà comblés** par la
  vague précédente et ne sont rappelés ici que pour clore le compte : `snoozeKey`
  est une prop du bandeau et d'`AppUpdates` depuis la 3.26.0 (#95), et `title`
  accepte un `ReactNode` depuis la même version (#99) — l'icône Sparkles que
  miss-genius avait perdue est donc reposable sans rien attendre. Restaient trois
  manques réels.

  **1. UNE SEULE SORTIE.** `mister-puzzle` offrait « Plus tard (24 h) », persistée,
  ET « Ignorer », le temps de la session. Le bandeau n'en rendait qu'une, et la
  migration a fait disparaître la seconde : `secondaryActions="both"` la rend.

  Le bouton historique NE BOUGE PAS. `[data-dwc="update-banner-dismiss"]` désigne
  toujours le même bouton, à la même place, avec la même action ; `'both'` ne fait
  qu'ajouter le suivant sous `[data-dwc="update-banner-ignore"]`. Deux apps
  habillent ce sélecteur dans leur CSS (miss-carbook, miss-genius) : opter pour
  deux sorties ne leur décoiffe rien. Sans report à offrir (`snoozeHours` à 0),
  `'both'` se comporte exactement comme `'auto'` — deux boutons qui écartent tous
  deux pour la session ne diraient rien de plus.

  Un libellé était nécessaire : `update.snooze` et `update.dismiss` valent TOUS
  DEUX « Plus tard » (« Later » en anglais). Chacun est juste tant qu'il est seul à
  l'écran ; côte à côte, ils ne diraient plus lequel persiste. D'où `update.ignore`
  (« Ignorer » / « Dismiss »), ajouté **sans toucher** aux deux autres : aucune app
  existante ne change d'affichage.

  **2. RIEN NE RENDAIT `offlineReady`.** Le hook l'expose depuis toujours ;
  `miss-genius` gardait pour ça un `OfflineReadyNotice` à elle. `showOfflineReady`
  le fait rendre par le bandeau, avec la précédence que cette app avait écrite :
  tant qu'une version attend, le message hors ligne se tait — y compris une fois le
  bandeau de mise à jour écarté, sans quoi l'écartement ferait surgir l'autre.

  Le relevé du 31/08/2026 dit qu'UNE SEULE app du parc affiche ce message ; les
  cinq autres qui touchent `offlineReady` ont un `onOfflineReady() {}` vide ou un
  `console.log`. La 3.26.0 avait refusé le composant pour cette raison. Ce qui
  change l'arbitrage, ce n'est pas le décompte — c'est la forme retenue : une prop
  sur le bandeau existant, sans nouveau composant ni nouveau fichier, dont le coût
  est nul pour les seize apps qui ne la posent pas.

  L'interrupteur ne s'appelle pas `offlineReady` : l'état du hook porte déjà ce nom
  sur les mêmes props, et l'écraserait à chaque rendu.

  **3. LE STUB ÉTAIT PUBLIÉ, PAS L'ALIAS.** `testing/pwa-register` existe depuis la
  3.26.0, mais le poser demandait encore de recopier un
  `fileURLToPath(import.meta.resolve(…))` — et cette forme-là fait résoudre un
  sous-chemin d'export depuis le `vitest.config.ts` de l'app, ce qui échoue sous un
  gestionnaire de paquets qui n'aplatit pas `node_modules` et sous les runtimes où
  `import.meta.resolve` est asynchrone. `vitest-base` exporte désormais
  `pwaRegisterAlias`, qui résout depuis le paquet :

  ```ts
  resolve: { alias: { ...pwaRegisterAlias } }
  ```

  Vérifié dans les deux sens sur une app jetable, paquet installé depuis son
  tarball : avec l'alias, un module source qui écrit
  `import { registerSW } from 'virtual:pwa-register'` se monte et le bandeau
  s'affiche ; sans lui, et malgré le `vi.mock` de `vitest-setup`, le test meurt sur
  `Failed to resolve import "virtual:pwa-register"`. Ce piège est maintenant décrit
  en tête de `vitest-setup` — là où on le rencontre, et non dans un chapitre plus
  loin.

  Deux pièges documentés au passage : l'alias va dans `vitest.config.ts` et JAMAIS
  dans `vite.config.ts` (le build servirait le double aux navigateurs, et l'app
  n'enregistrerait plus aucun service worker) ; et `virtual:pwa-register/react`
  n'est pas couvert alors que l'entrée le capte quand même, les alias Vite
  s'appliquant par préfixe. Aucune app du parc ne l'importe.

- 655f7d7: `format` — la devise liée à `createFormatters` survit enfin aux options.

  **Le défaut.** `formatCurrency` reconnaît des options à la place de la devise
  depuis #100. `createFormatters(…).currency` les lui transmettait telles quelles,
  donc à cette place — et `formatCurrency` retombait alors sur son propre défaut,
  `'EUR'`, sans jamais voir la devise que la fabrique avait liée :

  ```js
  const fmt = createFormatters('fr-FR', { currency: 'USD' });
  fmt.currency(1234); // « 1 234,00 $US »
  fmt.currency(1234, { maximumFractionDigits: 0 }); // « 1 234 € »  ← USD perdu
  ```

  Un montant en dollars s'affichait EN EUROS. Aucune erreur, aucun avertissement,
  le symbole ment simplement sur le montant — c'est très exactement le défaut que
  ce module reproche aux copies qu'il remplace, et le seul de la famille où le
  silence produit une valeur fausse plutôt qu'un format inchangé.

  Les options sont désormais reconnues à cette place, puis réappliquées PAR-DESSUS
  la devise liée. `{ currency: … }` passé dans les options l'emporte toujours,
  comme partout ailleurs dans le module.

  **`currency()` gagne une 3ᵉ place.** `fmt.currency(1234, 'GBP', { … })` : un
  code explicite ET des options. La forme était ignorée en silence, faute d'être
  transmise.

  **Ce que le `.d.ts` taisait.** La signature annonçait `code?: string`, si bien
  que la forme qui marchait déjà au runtime était refusée à la compilation
  (`TS2345`). Elle accepte maintenant les deux places, et la prose de
  `formatCurrency` mentionne enfin sa 4ᵉ position — locale et devise nommées,
  options par-dessus — que seule la signature laissait deviner et qu'aucun test ne
  couvrait.

  Correctif vérifié par mutation : rétablir la transmission directe fait tomber le
  test qui nomme la devise liée.

### Patch Changes

- 52ab159: `similarity` — l'en-tête dit désormais qu'une de ses deux provenances ne pourra
  jamais l'importer.

  Le cœur métier de `miss-lookhouse` (`src/domain/`, dont son anti-doublons) est
  **recopié vers des Supabase Edge Functions** par un script de build. Ce code
  tourne donc aussi sous Deno, qui ne sait pas résoudre un paquet publié sur un
  registre privé — la limite déjà constatée chez `mister-doc`, mais qui porte ici
  sur **tout un dossier** : `scoring`, `similarity`, `clustering`, `priceHistory`,
  `normalize`, `text` et `imageHash` sont dans le même cas.

  Le corollaire mérite d'être écrit plutôt que redécouvert : un module tiré d'un
  code qui franchit la frontière Deno est un module que son donneur ne récupérera
  pas. Ça ne l'invalide pas — l'autre provenance l'importe — mais ça se sait
  d'avance, et ça évite d'inscrire une app dans un lot d'adoption qu'elle ne peut
  pas tenir.

- 04b4639: `image` — décoder n'est pas accepter, et c'est enfin écrit.

  **L'écart.** `compressImageToMaxBytes` documente le GIF (« les GIF animés
  deviennent une image fixe ») pendant que `IMAGE_ACCEPTED_TYPES`, dans le MÊME
  fichier, le refuse. L'adoption de `miss-carbook` (#16) l'a relevé : le module
  sait traiter un format que son propre validateur rejette par défaut.

  **L'arbitrage : le défaut ne bouge pas.** Élargir la liste ici la changerait pour
  tout le monde. `bac-sable` appelle `validateImageFile(file)` **sans option**,
  sous un `accept="image/jpeg,image/png,image/webp"` et un message qui annonce
  « Formats acceptés : JPEG, PNG, WebP » — un défaut plus permissif lui ferait
  accepter en silence ce que son propre écran refuse, et la régression partirait
  telle quelle vers le miroir public `mister-family-map`. `mister-puzzle`, lui,
  liste déjà `'image/gif'` explicitement : le défaut élargi ne lui apporterait
  qu'un doublon. Une régression réelle contre zéro gain.

  Ce qui manquait n'était donc pas la permission, c'était la RAISON. Elle est
  maintenant dans l'en-tête de `image.js`, dans `image.d.ts` — la surface que les
  trois apps TypeScript lisent réellement dans leur éditeur, et qui ne disait rien
  — et dans un test qui empêche qu'on « corrige » l'incohérence en déplaçant le
  défaut.

  **Un correctif au passage.** Le message d'échec de lecture disait « Essayez un
  autre fichier (JPEG, PNG, WebP ou GIF) » : il PROMETTAIT à l'utilisateur final un
  format que le défaut de ce module refuse, et qu'une app comme `bac-sable` refuse
  à l'écran. Ce module ne connaît pas la liste de son appelant ; il ne nomme plus
  que le plancher, que toute app accepte par construction — « Essayez une photo
  JPEG ou PNG. »

## 3.26.0

### Minor Changes

- 418a9e2: `format` — les options passées à la place de la locale ne sont plus avalées.

  **Le piège.** Huit fonctions ont la forme `(valeur, locale, options)`, mais
  `formatNumber(1234, { maximumFractionDigits: 0 })` est le réflexe naturel — et
  c'était un appel **silencieux** : `Intl` accepte n'importe quoi comme `locales`
  sans lever, l'objet passait pour une locale illisible, la locale par défaut
  reprenait la main, et **les options disparaissaient**. Aucune erreur, un format
  simplement inchangé, et un appelant convaincu d'avoir configuré quelque chose.

  Une locale est toujours une chaîne (ou un tableau de chaînes) : un objet à cette
  place ne peut être que des options. Elles sont désormais reconnues. Non ambigu,
  non cassant — la forme historique est verrouillée par un test, tableau de
  locales compris.

  **`formatCurrency` gagne des options.** Il n'en acceptait aucune : afficher un
  prix sans centimes était **impossible** sans réimplémenter la fonction. C'est ce
  que `miss-supaboss` demandait.

  **`dateStyle` et `timeStyle` remplacent les composantes** au lieu de s'y
  ajouter. `Intl` lève « Invalid option » quand ils côtoient `year`/`month`/`day`,
  que ce module posait par défaut : demander une date longue faisait donc échouer
  l'appel. Une migration l'avait rapporté comme « ça lève une TypeError » — le
  diagnostic était juste, la cause était ailleurs.

  Les deux correctifs sont vérifiés par mutation : retirer la reconnaissance ou
  l'exclusion fait tomber le test qui la nomme.

- e87fba6: Les manques que la vague des bandeaux de mise à jour a nommés. Huit apps ont
  migré vers `react/update-prompt-banner` le 30/08/2026 ; chacune a laissé derrière
  elle une ligne qu'elle a dû écrire à la main. Quatre sont comblées, toutes
  promues d'un code déjà éprouvé dans les apps. La cinquième est refusée, et c'est
  écrit.

  **`testing/pwa-register` — le double de `virtual:pwa-register`, PILOTABLE.** Le
  plus gros doublon du parc : **douze dépôts** portent ce fichier écrit à la main,
  sous trois noms différents, plus les douze `resolve.alias` qui vont avec. Le
  `vi.mock` de `vitest-setup` ne suffit pas — il agit à l'exécution, quand Vite a
  déjà refusé de transformer le module importateur — et il faut donc un vrai
  fichier. Mais les douze copies sont **muettes** : un `registerSW` qui n'appelle
  jamais `onNeedRefresh` prouve qu'un composant se monte, jamais qu'un bandeau peut
  s'afficher. C'est par ce trou qu'une app a vécu des mois avec une bannière montée
  sans `registerSW`, donc structurellement incapable d'apparaître, et c'est
  pourquoi les huit tests de bannière écrits pendant la vague ont tous dû
  refabriquer un double pilotable par-dessus le double muet — de quatre façons
  différentes.

  Le double publié pilote (`swStub.needRefresh()`), et il **lève** quand personne
  n'a injecté `registerSW` : la panne silencieuse devient un message. Son
  `reset()` renouvelle l'**identité** de `registerSW`, faute de quoi la `WeakMap`
  de `useUpdatePrompt` — qui existe pour ne pas doubler les écouteurs sous
  `StrictMode` — garderait `needRefresh` d'un test au suivant. C'est le piège que
  huit migrations ont rencontré chacune de leur côté.

  **`unregisterServiceWorkers` — la désinscription de développement.** Cinq apps
  la portent dans leur `register-sw.ts`, avec les mêmes lignes : sans elle, un
  worker resté d'une session précédente sert du cache périmé pendant qu'on code.
  Trois défauts communs aux cinq copies sont corrigés. Leur `.catch()` ne couvre
  que `getRegistrations()`, pas les `unregister()` lancés dans le `forEach` : une
  seule désinscription qui échoue devient un **rejet non capté**, pendant le
  démarrage de l'app. Aucune ne plafonne cette `getRegistrations()`, la même qui
  peut bloquer plusieurs secondes sur iOS en mode autonome. Et aucune ne rend rien,
  donc rien ne s'observe. La CONDITION (`import.meta.env.DEV`) reste dans l'app :
  ce paquet est aussi lu par `node --test`, qui n'a pas `import.meta.env`.

  **Les rappels d'enregistrement ne sont plus avalés.** `connect()` ne transmettait
  que `immediate`, `onNeedRefresh` et `onOfflineReady` : `mister-doc` et
  `mister-qowa` ont dû enrober `registerSW` dans une constante de module pour
  récupérer, l'un sa journalisation d'échec — sans laquelle une panne
  d'enregistrement est indiscernable d'une app à jour — l'autre sa revérification
  horaire. `onRegisterError`, `onRegisteredSW` et `onRegistered` sont désormais des
  options de `useUpdatePrompt`, de `UpdatePromptBanner` et d'`AppUpdates`. Elles
  sont lues à travers une référence : une fonction écrite en ligne ne
  ré-enregistre rien.

  **`snoozeKey` devient une prop.** `mister-puzzle` a dû verser son report en cours
  dans la clé du socle au chargement de son module, sinon la migration oubliait
  tout report actif — et le bandeau revenait aussitôt chez qui avait justement
  demandé le silence.

  **Un défaut trouvé en chemin.** `AppUpdates` lisait `snoozeHours` pour calculer
  son état, mais ne le passait pas au bandeau : celui-ci retombait sur `0`, donc
  sur « écarter pour la session ». Le report que le fournisseur tenait n'était
  atteignable par **aucun clic**.

  **Ce qui est refusé : rien ne rend `offlineReady`.** Le hook l'expose, aucun
  composant ne l'affiche, et une seule app du parc montre ce message. Le socle
  promeut ce que plusieurs apps ont convergé à écrire ; ici il n'y a pas de
  convergence à recueillir, rien qu'une intention. Le motif est écrit dans
  l'en-tête d'`update-prompt-banner` : le jour où une deuxième app l'écrit, les
  deux copies diront ce qui doit être partagé.

  `react/update-prompt-banner` sort de `SANS_TEST_DIRECT` : il a maintenant ses
  tests. Six garanties sont vérifiées **par mutation** — retirer la ligne fait
  tomber le test qui la nomme.

- 162d914: Thème — deux défauts que trois adoptions ont fait tomber le même jour.

  **Le script anti-FOUC causait le FOUC.** Sans valeur stockée, `themeBootSource`
  résolvait **toujours** contre `prefers-color-scheme`, en ignorant le
  `defaultTheme` qu'on lui passait. Or `useTheme` le respecte, lui : une app
  déclarant `defaultTheme: 'light'` obtenait un premier rendu **sombre** (le
  système), puis un basculement en clair (React) — exactement le scintillement que
  ce script existe pour supprimer, causé par le script lui-même. Et seulement chez
  les utilisateurs dont le système contredit le défaut de l'app, donc jamais chez
  celui qui l'a écrit. `system` continue de se résoudre par le système : c'est ce
  que le mot veut dire, et c'est le défaut.

  **Le catalogue de palettes n'est plus embarqué de force.** `theme-provider.js`
  importait statiquement `themes.js` — 22 ko, dix-sept palettes — alors que les
  **quatre** apps du parc qui montent `ThemeProvider` ne passent **aucun `appId`**,
  pour lequel la résolution rendait `null`. +15,6 ko bruts mesurés sur
  `miss-carbook`, pour zéro variable peinte. La résolution par `appId` devient
  paresseuse, et une nouvelle prop **`palette`** permet de fournir la palette
  directement : synchrone, sans frame non peinte, et sans tirer les seize autres.

  Aucune rupture : `appId` continue de fonctionner, `palette` l'emporte quand les
  deux sont donnés. Cinq tests, dont un qui interdit le retour de l'import
  statique — la source est la seule façon d'observer un import, un module chargé
  ne distinguant plus le statique du paresseux résolu.

- 231f7e9: `title` accepte un nœud React, et la bannière d'installation ne peut plus
  nommer sa région `[object Object]`.

  **Deux migrations ont perdu une icône le même jour, pour la même raison** :
  `miss-genius` sur le bandeau de mise à jour (une icône Sparkles), `mister-doc`
  sur **six** dialogues. Les deux rapports contenaient la même phrase — « `title`
  est typé `string` ». Il s'élargit à `ReactNode` sur `Sheet`, `ConfirmDialog`,
  `EmptyState`, `ErrorBoundary`, `UpdatePromptBanner` et `PwaInstallPrompt`.

  **Et un piège que l'élargissement aurait ouvert en silence.** Le titre est rendu
  comme ENFANT partout — sauf dans `PwaInstallPrompt`, qui le passait AUSSI en
  `aria-label`. Un nœud React y aurait donné **`[object Object]` comme nom
  accessible** de la région, sans la moindre erreur de compilation. La bannière
  pointe désormais son titre rendu par `aria-labelledby`, ce qui marche pour les
  deux formes et garde le nom synchronisé avec ce qui est affiché.

  Vérifié par mutation : remettre `aria-label` fait tomber le test qui le nomme.
  Le test monte la bannière dans jsdom et émet `beforeinstallprompt`, faute de
  quoi le composant rend `null` — et des assertions d'absence sur une chaîne vide
  passeraient toutes en ne prouvant rien.

### Patch Changes

- 7cd2656: `react/bottom-nav` — l'en-tête disait faux sur une app, et taisait deux pièges
  d'adoption.

  **Le faux.** Il affirmait que « mister-puzzle a la même chose sous le nom
  `Navbar` ». Vérification faite en migrant : son `Navbar.tsx` est un **en-tête
  haut collant** — logo, progression, hamburger, menu de thème — et **ne porte
  aucune destination**. L'app n'a d'ailleurs aucun routeur : deux écrans, choisis
  par le hash de l'URL. `BottomNav` exige une liste statique de routes ; puzzle
  n'en a pas. L'affirmation venait d'une ressemblance de nom de fichier, jamais
  vérifiée, et elle a maintenu un dépôt sur une liste de migration pendant des
  semaines.

  Le relevé d'adoption portait la même erreur : `Navbar.tsx` est retiré de la
  table des équivalences, où il ne produisait que des faux positifs — un seul
  dépôt du parc porte ce nom, et c'est celui-là.

  **Les deux tacites**, chacun payé deux fois (mister-cim10, puis
  mister-footcoach) avant d'être écrit :
  - **brancher `Link`, pas `NavLink`** — `NavLink` redéclare son propre
    `aria-current` **après** l'étalement des props, ce qui donne deux sources de
    vérité pour l'état actif ; et `end` ne lui est pas transmis ;
  - **`currentPath` est obligatoire dès que le routeur a un `basename`** — le
    repli lit `window.location.pathname`, qui vaut `/mon-app/equipes` là où les
    `href` valent `/equipes` : **aucun onglet ne serait actif**, et seulement une
    fois déployé, jamais en développement.

- fc0593c: `components.css` — un même jeton ne porte plus deux replis différents.

  `--text-fluid-xs` retombait sur `0.8rem` à huit endroits et sur `0.75rem` sur
  les onglets de `BottomNav`. Sans conséquence pour les seize apps qui importent
  le preset — la variable y est définie — mais **une app qui ne le prend pas ne
  voit QUE les replis**, et obtenait donc deux tailles pour une seule intention.

  Le cas n'est pas théorique : `mister-quota`, en Electron sans Tailwind, vient de
  prendre la feuille seule. Sa migration a d'ailleurs montré que le motif
  d'abstention de cette app ne tenait pas — `components.css` ne contient ni
  `@apply`, ni `@tailwind`, ni `theme()`, et tous ses sélecteurs sont portés par
  `[data-dwc="…"]`, donc sans collision possible. Le README le dit maintenant, et
  précise que la feuille lit **huit variables de l'échelle fluide en plus des
  quinze jetons du contrat**, toutes avec repli.

  `test/components-css.test.mjs` garde la cohérence — sur les replis **scalaires**
  seulement. Les replis de couleur imbriquent `light-dark()`, `color-mix()` ou un
  second `var()` : les comparer demande un analyseur, pas une expression
  rationnelle, et une expression rationnelle qui les tronque comparerait des
  valeurs fausses. Un garde-fou étroit et exact vaut mieux qu'un large et menteur.

## 3.25.0

### Minor Changes

- c96ff88: `image` — le module est enfin testable, et deux défauts que trois adoptions ont
  mis au jour sont corrigés.

  **La même option, deux défauts différents.** `stripImageMetadata` lisait
  `IMAGE_MAX_DIMENSION` (2048) quand `compressImageToMaxBytes` codait `2560` en
  dur, sous le même nom d'option `maxDimension`. La divergence est désormais
  **intentionnelle et nommée** : `IMAGE_COMPRESS_START_DIMENSION` est exportée, et
  son en-tête dit pourquoi elle dépasse le plafond d'affichage — viser un budget
  d'octets autorise à partir plus haut, et l'unifier silencieusement à 2048
  dégraderait les photos de `miss-carbook`, dont la compression est promue ici. Un
  test empêche qu'on les « corrige » en les rapprochant.

  **Le DOM est isolé derrière deux coutures.** `render` et `encode` sont
  injectables, et la géométrie devient une fonction pure exportée, `fitWithin`.
  Ces fonctions n'avaient aucun test au-delà de leur partie pure — non par oubli,
  mais parce que `createImageBitmap` est absent de jsdom : simuler un canvas
  aurait donné des tests ne prouvant que leur propre bouchon. La décision — quelle
  taille, quelle qualité, quand s'arrêter — se vérifie maintenant sans lui, en
  18 tests. Le dessin reste hors de portée, et c'est écrit.

  `fitWithin` publie les trois garanties qui étaient jusqu'ici implicites : jamais
  d'agrandissement, plancher à 1 px sur chaque côté (une bande 1 × 5000 arrondit
  sa petite dimension à 0, et un canvas de largeur nulle fait échouer `toBlob`
  sans rien dire), rapport d'aspect conservé.

  `compressImageToMaxBytes` accepte en outre une horloge `now`, pour que le
  `lastModified` produit soit stable en test.

  **En-tête corrigé.** Il affirmait que la contribution de `mister-puzzle` était
  « couverte par les deux précédentes ». Sa migration (#15) a prouvé le
  contraire : sa sortie doit être une **chaîne** (Firebase RTDB ne stocke pas de
  binaire) et son budget se compte en **caractères de base64**, pas en octets. Le
  dernier maillon reste légitimement chez elle.

  Aucune rupture : les appels existants gardent leur comportement, les coutures
  sont facultatives.

### Patch Changes

- 4dfc23e: La table « Exports npm » du README documente enfin **les 137 sous-chemins
  publiés**, contre 62 auparavant. Les 75 manquants n'étaient pas des modules
  mineurs : `security`, `markdown`, `similarity`, `haptics`, `audio`, `speech`,
  `rate-limit`, `geocode-ban`, `image`, les trois transports `push/*`, sept hooks
  React promus d'apps de la famille et quatre composants d'interface — dont 22
  sans aucune mention ailleurs dans la page.

  C'est la leçon `sparkline` à l'échelle du tiers du paquet : ce module est resté
  inutilisé non parce qu'il manquait, mais parce qu'il était introuvable. Les
  relevés d'adoption comptaient donc des doublons pour du code que les apps ne
  pouvaient pas découvrir.

  `test/package-surface.test.mjs` empêche la dérive de revenir : publier un
  sous-chemin sans l'inscrire dans la table fait échouer `npm test`. Seule la
  présence de la ligne est vérifiée, pas son contenu.

  Le journal de campagne consigne par ailleurs ce que les quatre migrations
  `ical` ont appris — dont la **limite du paquet** : il ne franchit pas la
  frontière Deno, car GitHub Packages exige un jeton même en lecture et le
  constructeur distant de Supabase ne l'a pas. Pour du code qui tourne chez
  l'hébergeur, l'adoption utile est la référence écrite, pas l'import.

- 6469c21: `react/use-wake-lock` a enfin ses tests, et les angles morts de la suite
  deviennent des décisions déclarées.

  **Ce que la campagne a payé pour l'apprendre.** Le hook a été promu de deux
  apps, publié, et importé par personne pendant des semaines — sans qu'aucun test
  ne l'ouvre jamais. Quand trois apps l'ont adopté le 30/08/2026, l'une d'elles
  portait dans sa copie un défaut que le paquet corrigeait **sans le prouver** :
  pas d'écoute de `visibilitychange`, donc l'écran s'éteignait en pleine
  contraction après un simple aller-retour dans une autre app. Une autre laissait
  fuir une demande de verrou encore en vol au démontage.

  Le hook du paquet était juste sur les deux points ; rien ne garantissait qu'il
  le reste. Huit tests le garantissent maintenant — la ré-acquisition au retour au
  premier plan, le relâchement d'une demande arrivée après le démontage, le
  silence quand l'API manque ou refuse, et le fait qu'inactif il ne demande rien
  (c'est ce qui porte le réglage « garder l'écran allumé » des apps). Les deux
  garanties centrales sont vérifiées **par mutation** : retirer la ligne
  correspondante du hook fait tomber le test qui la nomme, et lui seul.

  **Onze modules n'étaient ouverts par aucun test.** `test/package-surface.test.mjs`
  les fait maintenant apparaître : chacun est inscrit dans une liste nommée avec
  sa raison — API absente de Node (Web Audio, DeviceMotion, caméra, gestes
  tactiles), enveloppe fine dont le socle est déjà testé, ou transport exigeant un
  SDK complet. Publier un nouveau module sans test force désormais à venir écrire
  la sienne. Un second test empêche l'inverse : une exemption qui survit au test
  qu'on a fini par écrire cacherait la suivante.

## 3.24.0

### Minor Changes

- 985418c: **`./ical`** — l'agenda que quatre apps avaient écrit chacune de son côté.

  `bac-sable` (le plus propre, et le seul testé), `mister-footcoach`,
  `miss-uwh` et `mister-doc` engendrent tous du `.ics` (RFC 5545), et aucun de
  la même façon : deux n'écrivent pas de `DTSTAMP` — propriété **obligatoire** ;
  trois ne plient pas leurs lignes, le quatrième les plie en comptant les
  caractères et coupe donc les accents en deux ; deux calculent un lendemain à
  la main parce que le `DTEND` d'une journée entière est **exclusif** ; et
  `mister-doc` recalcule un horodatage par événement, si bien qu'un fichier
  engendré d'un seul coup en porte plusieurs.

  L'union tranche ce qui divergeait. **La date choisit sa nature** : une date
  ISO donne une journée entière, un horodatage sans décalage une heure
  **flottante** (18 h reste 18 h pour le parent en déplacement), un `Date` un
  **instant** UTC — écrire l'un pour l'autre décale l'agenda deux heures six
  mois par an, et seulement chez ceux qui voyagent. Le pliage est celui de
  `./vcard` : c'est le MÊME texte de RFC (§3.1 ici, §3.2 là), donc la même
  fonction plutôt qu'une cinquième réécriture. `DTSTAMP` est unique pour tout le
  fichier et **injectable**, comme dans `miss-uwh` — un export déterministe est
  un export testable. `URL` n'est plus échappée : c'est une valeur URI, et `\,`
  casse le lien. Et l'arithmétique d'une heure flottante se fait sur le cadran,
  pas sur un instant : le `icalEnd` de `mister-footcoach` déplace d'une heure
  une séance de 01 h 30 la nuit du changement d'heure, ce que la CI — en UTC —
  ne peut pas voir.

  Le flux d'abonnement de `mister-doc` est couvert (`METHOD`, `X-WR-TIMEZONE`,
  `REFRESH-INTERVAL` **et** `X-PUBLISHED-TTL`, `CATEGORIES`, `TRANSP`), tout
  comme le `STATUS` de `mister-footcoach` — un match annulé reste au calendrier,
  barré. En revanche, pas de `RRULE`, pas de `VALARM`, pas de `VTIMEZONE` :
  aucune des quatre n'en émet, la récurrence étant dépliée en amont par le
  domaine.

  Les quatre apps peuvent migrer : `bac-sable/src/shared/lib/ics.ts`,
  `mister-footcoach/src/utils/ical.ts`,
  `miss-uwh/src/features/export/icalExport.ts` et la partie génération de
  `mister-doc/supabase/functions/calendar/index.ts` — leurs cas de test servent
  de cas de test au module.

- 2af307c: Promotion de fonctionnalités issues des apps de la famille (P0/P1/P2).

  Nouveaux modules racine : `haptics` (API Vibration, patterns gradués),
  `audio` (synthèse WebAudio, presets sonores), `speech` (synthèse vocale),
  `image` (validation, suppression des métadonnées, compression sous budget),
  `rate-limit` (limiteur côté client, horloge injectable), `geocode-ban`
  (géocodage Base Adresse Nationale), `dates` (arithmétique pure, ISO local).

  Nouveaux sous-chemins React : `use-long-press`, `use-feedback` (son +
  vibration), `use-wake-lock`, `use-pull-to-refresh`, `use-keyboard-shortcuts`,
  `use-shake`, `use-async`, `use-undoable-state`, `segmented-control`,
  `connection-banner` (avec styles opt-in dans `components.css`).

  Extensions : `format` gagne `formatCount`, `formatUsage`, `formatDuration` ;
  `security` gagne `sanitizeUserText`, `sanitizeSingleLine`, `isSafeHttpUrl`
  (et `sanitizeInput` retire désormais les caractères de contrôle) ; `backend`
  gagne `classifyBackendError` ; `react/use-media-query` gagne
  `usePrefersHighContrast`.

- 01a8ca0: `/xlsx` : `buildXlsx` écrit plusieurs onglets, et l'en-tête du module cesse de
  promettre une adoption impossible.

  Le module se présentait comme le remplaçant du SheetJS-par-CDN de miss-uwh.
  C'était faux, et la relecture du code cible l'a établi : `buildWorkbookSheets`
  rend AU MOINS trois onglets — Bilan, Compte, Evolution —, 19 sur le jeu de
  démonstration, 30 au maximum (un par catégorie mouvementée du référentiel
  R1–R9 / D1–D13), là où `buildXlsx` codait en dur un `sheet1.xml`, un `<sheet>`,
  un `Override` et un `Relationship`. Le bouton promet « Classeur Excel
  multi-feuilles » : basculer, c'était livrer un onglet sur dix-neuf. La bascule
  a été refusée pour cette raison (miss-uwh PR #54), et l'app est restée sur
  SheetJS.

  `buildXlsx` accepte donc une feuille **ou un tableau de feuilles**. Chaque
  onglet a sa partie `xl/worksheets/sheetN.xml`, son `Override` de type de
  contenu, sa relation `rIdN` et son `<sheet name sheetId r:id>` — quatre
  numérotations qu'un test relit désormais ENSEMBLE, en suivant le chemin du
  tableur, parce qu'aucune ne se vérifie seule. Le `rId` des styles suit le
  nombre de feuilles (`rId{N+1}`) au lieu d'être figé à `rId2`, où il serait
  entré en collision avec la deuxième feuille.

  Deux ajustements que le classeur réel exigeait :
  - **`header` devient facultatif.** Une feuille de bilan n'a pas d'en-tête au
    sens du module : elle a un titre sur une cellule. Sans en-tête, les données
    commencent en ligne 1.
  - **Les lignes irrégulières sont des lignes.** Une ligne vide occupe sa ligne
    (`<row r="7"/>`) au lieu de disparaître — sans quoi tout ce qui suit remonte
    d'un cran ; une ligne d'une cellule reste d'une cellule ; une cellule absente
    n'est pas émise, et les suivantes gardent leur colonne.

  Les noms d'onglets sont maintenant **dédoublonnés** après assainissement
  (suffixe ` 2`, ` 3`…, base retaillée pour tenir en 31 caractères) : Excel
  compare sans la casse et refuse le classeur entier sur un doublon. Logique
  reprise de `safeSheetName` (miss-uwh), qui la tenait déjà pour ses catégories.
  La casse donnée par l'appelant est conservée.

  Aucune rupture, au sens fort : `buildXlsx({ name, header, rows })` rend les
  **mêmes octets** qu'en 3.23.0 — vérifié, et verrouillé par un test qui compare
  l'objet seul au tableau d'un élément. `buildXlsx([])` rend un classeur d'un
  onglet vide plutôt que de lever, comme `buildPdf([])` rend une page vide : un
  classeur sans onglet ne s'ouvre pas.

  Migration : miss-uwh bascule `xlsxExport.ts` dès cette version publiée — son
  `buildWorkbookSheets` rend déjà des chaînes et des nombres, sans formule, ni
  format, ni largeur de colonne. Son **import** de classeurs reste sur SheetJS :
  le socle n'écrit que.

### Patch Changes

- f79f20f: Trois finitions relevées par la campagne d'adoption du 30 août. Chacune avait
  obligé une migration à poser un contournement chez elle.

  `components.css` réduisait le mouvement du seul `sheet-panel` sous
  `prefers-reduced-motion`, alors que `confirm-panel` et `toast` portent la même
  entrée `dwc-rise` : une alerte et un message surgissaient malgré le réglage
  système. mister-puzzle (#14) avait dû reposer la règle côté app.

  Le commentaire du mode mono-action de `ConfirmDialog` présentait le `flex: 1` du
  bouton unique comme le rendu que mister-puzzle et mister-cim10 dessinaient à la
  main. C'est faux pour mister-cim10, dont l'alerte était compacte et alignée à
  droite — sa migration (#27) a dû poser un écart local. Le commentaire dit
  désormais le vrai, et rappelle qu'une identité d'app se reprend en deux lignes
  de CSS non « layered ».

  Le `.d.ts` de l'écran de secours ne déclarait pas toutes les props réellement
  acceptées : miss-supaboss (#30) avait dû passer la référence de corrélation en
  spread commenté. Aucun changement de comportement, le type dit ce que le code
  fait déjà.

- eeba262: `realtime/supabase` : deux abonnements à la même table ne se marchent plus
  dessus, et une tentative qui échoue ne fuit plus un canal.

  Le transport nommait son canal `dwc:<schema>:<table>` — **sans le filtre**.
  Trois comportements de `@supabase/realtime-js` 2.107.0 se combinaient alors en
  un échec parfaitement muet : `RealtimeClient.channel(sujet)` REND le canal déjà
  enregistré sous ce sujet au lieu d'en créer un ; `RealtimeChannel.subscribe()`
  ne fait RIEN sur un canal qui n'est pas `closed` — pas d'erreur, pas de rappel ;
  et `removeChannel()` est asynchrone, si bien que le canal sortant reste
  enregistré, en état `leaving`, le temps de l'aller-retour serveur. Deux
  abonnements à la même table avec des filtres différents — un fil de
  commentaires par candidat et un journal par espace de travail, cas d'école —
  recevaient donc le même canal : le second y greffait ses écouteurs, son
  `subscribe()` ne faisait rien, la promesse de `connect()` ne se résolvait
  **jamais**, et l'écran restait muet sans qu'aucune erreur ne le dise. Le
  démontage-remontage de React dans un même commit produisait exactement le même
  silence.

  Le sujet porte maintenant le filtre — pour rester lisible dans une trace ou
  dans `getChannels()` — **et** un numéro monotone, interne au module, renouvelé
  à chaque tentative : la lisibilité et l'unicité sont deux besoins distincts, et
  deux abonnements rigoureusement identiques doivent coexister aussi.
  `channelName` remplace la part lisible sans figer le sujet, sans quoi un nom en
  dur réintroduirait la collision.

  Second défaut, même diagnostic : une tentative qui échouait **avant**
  `SUBSCRIBED` ne donnait aucune poignée de fermeture à l'appelant — il ne
  pouvait donc pas nettoyer, et le canal restait dans `client.channels` pour
  toujours, un de plus à chaque montage (deux par montage en développement).
  `CHANNEL_ERROR`, `TIMED_OUT`, une levée pendant l'abonnement, et désormais un
  `CLOSED` mort-né — qui laissait jusqu'ici la promesse en suspens pour toujours,
  sans erreur ni tentative suivante — retirent le canal du client avant de
  rejeter.

  Diagnostic établi pendant la migration de miss-carbook (mister-guiiug/miss-carbook#14),
  qui a dû contourner côté app : un client factice qui suffixait le sujet d'un
  compteur de module et gardait un `Set` de canaux orphelins à refermer au
  démontage. Ce contournement peut être retiré de `useRealtimeTable.ts` dès cette
  version publiée — le socle tient les deux garanties.

  En revanche, `catchUp` n'applique **toujours pas** le `filter` de l'abonnement,
  et ce n'est pas corrigé ici : le rattrapage interroge la table sur la seule
  colonne curseur, et réappliquer un filtre PostgREST demanderait d'en interpréter
  la grammaire (`eq`, `in`, `neq`…) pour un résultat qui resterait approximatif.
  La limite est en revanche écrite noir sur blanc — en-tête du module, `.d.ts` et
  README —, parce qu'elle est un piège de sécurité **fonctionnelle** : là où la
  RLS laisse passer plusieurs espaces, le rattrapage fait entrer des lignes d'un
  autre espace que celui écouté, sans erreur, et seulement au retour d'une veille.

  Les tests posent un client Supabase factice fidèle aux trois comportements
  ci-dessus — un faux complaisant validerait le bogue au lieu de le montrer.
  Six d'entre eux échouaient sur le code précédent.

## 3.23.0

### Minor Changes

- 55bc947: `ConfirmDialog` : mode mono-action pour les alertes — `cancelLabel={null}`
  (et non `undefined`, qui garde le repli « Annuler ») retire le bouton
  Annuler. Le rôle `alertdialog` est conservé, le focus initial va sur
  l'action unique, Échap et le voile valent un « OK » (`onConfirm`, garde
  `loading` comprise), et le libellé par défaut devient « OK »
  (`labels.confirm.ok`, surchargeable). `onCancel` devient optionnel ; en
  deux-actions, rien ne change. Sous `components.css`, le bouton unique prend
  toute la rangée (`:only-child`, aucun nouveau jeton).

  Besoin remonté par trois apps pendant la campagne `components.css`, qui
  n'avaient pas pu migrer leurs boîtes d'alerte face aux deux boutons
  inconditionnels : l'`ErrorModal` de mister-puzzle, le mode « alert » du
  `DialogProvider` de mister-cim10, et la boîte d'erreur de miss-carbook.
  Les détails techniques dépliables de miss-carbook (+ bouton copier) restent
  applicatifs : les passer en `children`.

- 672a77e: `/pdf` : l'encodeur honore vraiment le WinAnsi que la fonte déclare. Le
  texte passait en Latin-1 : tout point de code > 0xFF devenait « ? » — y
  compris €, ’, “ ”, —, –, …, œ, ™, que CP1252 place pourtant sur les
  positions 0x80–0x9F. Une table de transcodage Unicode → CP1252 couvre ces
  27 caractères ; le reste (émoji, grec…) devient toujours « ? », et une
  paire de substitution n'en produit qu'un seul.

### Patch Changes

- 4a2469f: `Sheet` et `ConfirmDialog` : le clic sur le voile ferme vraiment. Les deux
  composants écoutaient le clic sur la racine avec une garde
  `target === currentTarget`, mais le voile (`sheet-backdrop` /
  `confirm-backdrop`) est un enfant qui recouvre toute la racine (`inset: 0`
  dans `components.css`) : en navigateur, c'est LUI la cible du clic, la garde
  échouait, et rien ne se fermait jamais. Invisible en jsdom — pas de
  hit-testing, les tests dispatchaient sur la racine — le bug a été mesuré en
  vrai navigateur par deux apps pendant la campagne `components.css`
  (mister-footcoach#25, mister-molkky#14). Le gestionnaire accepte désormais
  deux cibles, la racine OU le voile : les apps qui ont posé la rustine
  `[data-dwc='sheet-backdrop'] { pointer-events: none; }` — chez elles le clic
  traverse et atterrit sur la racine — ferment toujours, et pourront retirer
  la rustine. Un clic dans le panneau ne ferme toujours pas ; la garde
  `loading` du `ConfirmDialog` (deux-actions comme mono-action) est inchangée.

## 3.22.0

### Minor Changes

- 4234789: Appairage : codes courts + QR, promus de mister-qowa, mister-molkky et
  miss-ticket-pwa. `/pairing` (pur) : alphabets nommés (`numeric`,
  `crockford32` avec correction des confusions, `antiConfusion`),
  `generateCode` (aléa crypto injectable, tirage par rejet sans biais),
  `normalizeCode` (les confusions ne sortent plus de l'alphabet), et
  `buildDeepLink`/`parseDeepLink` pour les liens `schéma:action?clé=valeur`.
  `/qr` : `qrToDataUrl`/`qrToSvg` par la peer optionnelle `qrcode`, chargée
  paresseusement, erreur explicite si elle manque.
  `/react/use-qr-scanner` : le cycle de vie caméra de la peer optionnelle
  `qr-scanner` — câblage dans un effet, arrêt et destruction garantis.
- de552ba: Authentification : le port `auth/` et ses adaptateurs, promus de cinq implémentations Supabase Auth indépendantes — mister-doc (la référence MFA : assurance aal1/aal2, enrôlement TOTP, erreurs traduites), miss-uwh (needsMfa + purge locale à la déconnexion), miss-lookhouse et miss-carbook (le même câblage getSession/onAuthStateChange recopié, drapeaux de montage contre la réponse périmée), mister-molkky (session anonyme avec repli silencieux quand le projet la désactive), et l'adaptateur local de bac-sable qui prouve le contrat en quatre méthodes.
  - `auth/` : machine d'état de session (`loading` → `signed-out` | `signed-in` | `needs-mfa`), hydratations numérotées (une réponse périmée ne s'applique jamais), lecture MFA best-effort (l'échec hors-ligne ne verrouille pas), aucune notion de rôle métier (voir `react/use-action-guard`).
  - `auth/supabase` : adaptateur v2 à client injecté (peer optionnelle) — mot de passe, lien magique/OTP, inscription avec `needsConfirmation`, anonyme avec le repli de molkky, erreurs rendues `{ code, message }`.
  - `auth/mfa` : TOTP fidèle à `mister-doc/backend/mfa.ts` — enrôlement (qr_code/secret/uri tels que Supabase les donne, nettoyage des facteurs abandonnés), défi, facteurs. Pas de codes de récupération : ceux de doc sont des RPC applicatives, pas une API Supabase.
  - `auth/errors-fr` : carte française des erreurs, fusion doc (sous-chaînes) + carbook (codes stables), repli configurable.
  - `react/use-auth` (useSyncExternalStore, sans Provider) et `react/auth-gate` (garde non stylée loading/fallback/mfa/children, avec le `bypass` du mode local : la sécurité réelle est la RLS).

- f9677c3: `components.css` : habiller les graphiques minuscules, et faire de la frontière d'erreur montée à la racine un vrai écran de secours.

  **`[data-dwc='sparkline' | 'bars' | 'gauge']`** — les composants de `/react/sparkline` rendent la géométrie, jamais la couleur : sans habillage, les barres (hauteur en %) et la jauge s'effondrent faute de boîte. L'habillage pose les dimensions par défaut, l'encre de marque via `currentColor` (recolorer = une règle `color` de l'app), et rend l'alternative textuelle de `describeSeries` lue-mais-pas-vue sans dépendre d'un utilitaire `sr-only` que l'app a pu purger. En contraste forcé, barres et jauge — qui n'existaient que par leurs aplats, comme le squelette — reçoivent l'encre système.

  **`[data-dwc='error-boundary']` à la racine** — trois apps (mister-footcoach, miss-carbook, mister-puzzle) recopient le même bloc, à l'octet près : l'écran blanc évité doit être un **écran** centré, pas une bannière perdue en haut de page. La règle `:where(#root) > …` reprend leurs choix (plein écran, centré, cadre et fond de danger retirés — pleine page, ils crieraient plus fort que le message) sans toucher au rendu de la frontière posée au milieu d'une page. La référence à citer au support (`error-boundary-reference`) est enfin habillée : discrète, et copiable d'un geste (`user-select: all`).

  Tout reste dans le contrat : `@layer components`, les quinze variables `--dwc-*` et rien d'autre, un repli sur chaque `var()` — les garde-fous de `test/components-css.test.mjs` en témoignent.

- 58ec7f9: `createI18n` : `storageKey` devient optionnel (défaut `'dwc_locale'`).

  Le constat vient de deux copies locales du module (mister-cim10, miss-ticket-pwa) : trois lignes d'écart, dont la seule réelle est la clé localStorage. Une clé obligatoire n'était donc pas une protection, c'était le dernier prétexte à copier.

  Le défaut suit la convention des clés du paquet (`dwc_theme`, `dwc_app_version`, `dwc_error_log`). Les apps de la famille partagent une même origine GitHub Pages, donc un même `localStorage` : sous la clé partagée, la langue choisie suit l'utilisateur d'une app à l'autre — et une valeur étrangère aux `locales` de l'app est ignorée, comme avant. Pour isoler une app, ou pour reprendre une copie locale **sans perdre le choix déjà stocké**, on passe sa clé (motif famille : `'<app>_locale'`) ; c'est documenté dans le type et le JSDoc.

  Aucune rupture : `storageKey` était requis par le type, les huit apps déjà sur le module le passent donc toutes explicitement, et le défaut ne joue qu'en son absence. Un test le verrouille : la clé par défaut est lue au démarrage et écrite au changement de langue.

- a679fbf: Exports PDF et Excel — promus de mister-doc, où ils tournent en production.

  **`./pdf`** — `mister-doc/src/lib/pdf.ts` fabriquait déjà un vrai binaire `application/pdf` sans bibliothèque : A4 portrait, Helvetica, repère haut-gauche comme à l'écran, et surtout une table `xref` dont les offsets sont relevés sur les octets réellement écrits — ce qui rend le fichier ouvrable par les lecteurs stricts, pas seulement les tolérants. Deux changements à la promotion : `downloadPdf` passe par `downloadBlob` (`./download`), et `buildPdf([])` rend une page vide au lieu de lever — le repli que les deux consommateurs d'origine recopiaient chacun.

  **`./xlsx`** — `mister-doc/src/lib/xlsx.ts` et ses tests : un vrai classeur Office Open XML (archive ZIP « stored », CRC32 calculé, parties XML minimales, date figée donc export déterministe), avec des cellules numériques réellement typées — donc sommables — et l'en-tête en gras. C'est le fichier que l'utilisateur demande quand il dit « en Excel », et que le CSV `excel-fr` ne remplace pas.

  Qui attend ces modules : miss-contraction pour l'export du suivi à présenter à la maternité, mister-cim10 pour ses relevés de codage, mister-footcoach pour l'export RGPD des données des joueuses, et miss-uwh — qui produit son bilan comptable en chargeant SheetJS par CDN, et pourra s'en passer.

- af36a2d: Persistance versionnée et IndexedDB : les deux moitiés du stockage local que le parc réécrivait.

  **`./versioned-store`** — PROMU des jumeaux `miss-uwh` et `miss-genius` (enveloppe versionnée + `runMigrations` indexé par version source + validation zod, copiés-collés à la virgule près), avec l'idée qui leur manquait, prise à `miss-badminton` : une copie de côté AVANT toute transformation. La règle du module est unique : version d'après, donnée invalide, JSON tronqué — l'original est copié sous `{clé}.backup-…` (clés déterministes, donc bornées) avant le repli sur le seed. C'est l'inverse exact du contre-exemple `miss-lookhouse`, où une version inconnue JETAIT les données. La validation est injectée (`schema.parse`) — le socle ne prend pas la dépendance zod ; les migrations ne transforment que la donnée, le magasin tient le compte des versions, et une migration réussie est persistée pour ne tourner qu'une fois. S'appuie sur `createStore` de `./storage`, se compose avec `./backup` (l'enveloppe et ses copies partent en valeurs brutes).

  **`./idb`** — PROMU de `mister-molkky` (les deux object-stores : `kv` pour les valeurs, `blobs` pour les avatars), `miss-badminton` (`onblocked` : une mise à niveau bloquée par un autre onglet se dégrade au lieu d'attendre pour toujours) et `mister-doc` (best-effort : toute erreur avalée, jamais bloquant) — le même wrapper réécrit CINQ fois. Même philosophie que `./storage` : lire rend le `fallback`, écrire rend `false`, rien ne lève jamais — y compris quand `open` LÈVE (navigation privée Firefox) ou qu'une valeur refuse le clonage structuré. `available()` éprouve une vraie ouverture, pas la présence de l'API ; les écritures attendent `transaction.oncomplete`, le commit qui promet la durabilité ; et le nom de base est l'isolation, comme le préfixe de `createStore` — seize apps partagent l'origine. Testé contre une implémentation réelle (`fake-indexeddb`), pas un mock du wrapper.

- d485571: Synchro : la fabrique de client Supabase, et la file d'écritures hors-ligne qui manquait au socle.

  **`./supabase-client`** — PROMU de **5 apps** (miss-uwh, miss-lookhouse, mister-molkky, mister-doc, bac-sable) qui réécrivent la même fabrique avec de petites divergences — et c'est dans les divergences que sont les défauts. La doctrine anti-écran-blanc d'abord : « l'init au chargement du module tuait l'app avant `createRoot()` », commentaire retrouvé **mot pour mot** dans miss-carbook et mister-puzzle, sur deux backends. Ici rien ne s'exécute à l'import : configuration jugée par `missingConfig` (`./backend`, `SUPABASE_ENV_KEYS` se passe tel quel à un `requires`), SDK (~120 Ko, peer optionnelle) importé dynamiquement au premier `getClient()` — c'est la **promesse** qui est gardée, deux appels concurrents ne créent qu'un client —, options `auth` passables (`persistSession`, `flowType: 'pkce'`…), et `fetch` corrélé optionnel via `./correlation` (le motif du bac-sable).

  **`./sync-queue`** — le chemin **montant**, absent du socle (`realtime/` ne couvre que la descente). PROMU de miss-uwh (la référence : file persistante, drain sérialisé, backoff + jitter, lettres mortes) ; la copie de miss-lookhouse, « inspirée du syncQueue de miss-uwh », avait **perdu le retrait exponentiel** en route — la preuve que ça devait monter au socle — et mister-puzzle montrait le même besoin côté Firebase : le module est agnostique, `process` injecté. Le `Store` (`./storage`) injecté est la source de vérité, relu à chaque tour ; retrait par identifiant, jamais `slice(1)` ; lettre morte au lieu d'une tête bloquante (`defaultShouldRetry` de `react/net` fait la politique) ; rejeu auto-programmé via `backoffDelay` de `./realtime` — réutilisé, pas dupliqué ; fusion par entité (`keyOf`) ; plafond visible (`enqueue` rend `null`).

  `react/use-offline-queue` reste la variante React ; son en-tête renvoie désormais vers `sync-queue` (comportement inchangé).

### Patch Changes

- ffa6da0: Déclarer les peers optionnelles que le code promettait déjà : `@sentry/react` et `firebase`.

  `react/observability.js` lazy-importe `@sentry/react` et se documente « peer optionnelle » depuis sa promotion ; `realtime/firebase.js` et `push/firebase.js` ouvrent sur « Peer OPTIONNEL : `firebase` ». Aucun des trois n'était déclaré dans `package.json` : un `npm ls`, un audit de graphe ou un outil de renouvellement ne pouvaient pas savoir que ces modules attendent quelque chose — ni dans quelle plage.

  `@sentry/react` entre en `>=8.0.0` (le module n'appelle que `init` et `captureException`, stables depuis longtemps ; les apps mesurées sont en `^8.45.0`) et `firebase` en `>=9.0.0` (l'API injectée — `onSnapshot`, `getToken` — est la forme modulaire de la v9 ; les apps sont en `^11`/`^12`). Les deux sont `optional: true` : rien n'est installé ni exigé chez qui n'utilise pas ces transports.

  `firebase` est déclaré bien que jamais importé par le paquet — les objets sont **injectés** (`onSnapshot`, `messaging`, `getToken`…), précisément pour que le paquet ne décide pas de la version à la place de l'app. La déclaration optionnelle ne change rien à ça : elle dit seulement, au bon endroit, la plage avec laquelle ces adaptateurs savent travailler.

- b68c407: README : documenter `sparkline` et `secure-storage`, et nommer le piège `formatPercentage`.

  Deux modules publiés n'avaient **aucune** section dans « Utilisation » — zéro occurrence de `sparkline` (et `/react/sparkline`) comme de `secure-storage` dans tout le README. Un module qu'on ne trouve pas dans la doc est un module qu'on recopie : chacun reçoit sa section au format des voisines — quoi, API, exemple, limites. Celle de `sparkline` montre `describeSeries` (l'alternative textuelle, rédigée en français) ; celle de `secure-storage` reprend les avertissements de l'en-tête du module, parce qu'un coffre qui tait ce qu'il ne protège pas est pire qu'aucun coffre : pas de parade au XSS actif, et phrase oubliée = données irrécupérables.

  Le guide de migration gagne le piège `formatPercentage` : le socle attend une **proportion** (`0,42` → « 42 % », convention `Intl`), les copies locales attendaient l'échelle 0–100 (cas réel : `miss-contraction`). Le remplacement à l'identique compile, puis affiche « 4 200 % » — le guide donne le grep, les deux corrections, et le symptôme qui trahit un appel oublié.

## 3.21.1

### Patch Changes

- 835dac8: `components.css` : une boîte de confirmation ouverte depuis une feuille couvre enfin l'écran.

  `ConfirmDialog` est `position: fixed; inset: 0; z-index: 60`, et on l'ouvre le plus souvent **depuis** une feuille — donc à l'intérieur de `sheet-panel`. Son voile se repliait alors sur les dimensions de la feuille au lieu de couvrir l'écran, et son `z-index` restait prisonnier du panneau : la boîte s'affichait en transparence, par-dessus le formulaire. Mesuré sur `miss-uwh` : 480 × 634 au lieu de 1280 × 720.

  La cause n'est pas dans `ConfirmDialog` mais dans l'animation d'entrée des panneaux. `dwc-rise` portait `animation-fill-mode: both`, qui **retient** la valeur d'arrivée après la fin ; une transformation retenue reste une transformation, même réduite à l'identité, et un `transform` autre que `none` fait de l'élément le bloc conteneur de ses descendants `position: fixed`. Le panneau laissait `matrix(1, 0, 0, 1, 0, 0)` derrière lui, à demeure.

  `sheet-panel`, `confirm-panel` et `toast` passent donc à `backwards`. Aucun changement visible : `dwc-rise` n'ayant pas d'image-clé `to`, son état d'arrivée est déjà l'état naturel de l'élément — il n'y a rien à retenir, et rien ne saute à la fin. Le panneau retombe à `transform: none`, le voile à 1280 × 720.

  Une app qui redonne sa propre animation d'entrée aux panneaux en CSS non « layered » écrase cette règle et rouvre la brèche : utiliser `backwards` là aussi. Le détail est commenté sur `@keyframes dwc-rise`, et un garde-fou refuse désormais tout `both`/`forwards` dans le fichier.

## 3.21.0

### Minor Changes

- bebb1f1: Deuxième vague : géographie, garde d'action, sauvegarde, dump d'échec E2E, et la campagne outillée.

  **`./geo`** — PROMU de mister-family-map : haversine, validation, boîte englobante avec l'antiméridien géré, `formatDistance` français. Le socle en avait besoin lui-même : les tests de `./similarity` fabriquaient une distance approximative à la main — ils utilisent désormais la vraie.

  **`./react/use-action-guard`** — PROMU de miss-supaboss : un bouton bloqué qui dit POURQUOI. Codes stables (`offline`, puis vos vérifications ordonnées), texte traduit via les labels, `aria-disabled` plutôt que `disabled` (le bouton reste focusable, le motif reste découvrable), `wrap()` qui rend l'action inerte. Les rôles sont injectés — ils appartiennent aux apps.

  **`./backup`** — la moitié « sauvegarde » que la promotion de `storage` n'avait pas traitée. Export daté et identifié, valeurs BRUTES (un blob chiffré n'est pas du JSON et doit survivre), import qui valide TOUT avant la première écriture, et refus d'une sauvegarde d'une autre app — le pire échec étant le silencieux.

  **`playwright-base`** — `dumpAppState` + `rethrowWithState`, promus du try/catch qui a fermé le bug des doublons après trois échecs aveugles en CI. URL, titre, clés du stockage (pas les valeurs), état applicatif à la demande ; ne lève jamais.

  **La campagne** — `CAMPAGNE.md` (le mode d'emploi complet, gardes-fous compris) et `scripts/console-audit.mjs` : chaque `console.error`/`warn` orphelin, avec un nom de journal proposé — l'audit s'arrête où le jugement commence. La carte du codemod apprend `geo` ; `useActionGuard` en est volontairement absent, sa signature ayant changé à la promotion.

## 3.20.0

### Minor Changes

- 988d317: Exports Markdown, JSON et vCard — et un modèle de colonnes partagé.

  **`./columns`** — la déclaration de colonnes est désormais commune au CSV, au Markdown et au JSON : une déclaration, trois formats, le même contenu. `toJson` traite d'une seule façon ce que `JSON.stringify` traite de deux (`undefined` disparaît d'un objet mais devient `null` dans un tableau ; `NaN` et `Infinity` deviennent `null` sans prévenir).

  **`./markdown`** — tableaux qui restent des tableaux : la barre verticale est échappée (sinon elle coupe la ligne en colonnes), le retour à la ligne devient `<br>` (sinon il termine le tableau), et les colonnes sont alignées dans la SOURCE — un tableau Markdown est lu tel quel autant qu'il est rendu. Plus `toMarkdownList` pour ce qu'un tableau à dix colonnes rend illisible sur un téléphone.

  **`./vcard`** — vCard 4.0 (RFC 6350), avec les quatre règles qu'on découvre en production : CRLF et non LF, `FN` obligatoire, les cinq caractères à échapper, et surtout **le pliage compté en OCTETS** (§3.2) qui ne doit jamais couper un caractère en deux. Un pliage naïf coupe les accents en mojibake — pour des noms français, ce n'est pas un cas limite.

- 36c9b4b: Sept chantiers, tirés du relevé d'adoption des dix-sept apps.

  **Le constat d'abord** : sur les 23 besoins que les apps recopient encore — 130 fichiers — **aucun ne manquait au socle**. Ce n'est pas un problème de modules, c'en est un d'adoption. Deux chantiers s'en occupent, cinq ajoutent ce qui manque vraiment.

  **Adoption.** `scripts/adopt.mjs` remplace un fichier recopié par l'import du socle, app par app — essai à blanc par défaut, et refus explicite quand l'app a ajouté ses propres symboles à côté (`ListSkeleton`, `ToastViewport`, `formatPercent` : quatre cas réels détectés). La dette est désormais engendrée en tête du README par `npm run sync`, avec sa partition migration / promotion.

  **`./csv`** — construire un CSV, pas seulement le télécharger. Échappement RFC 4180 (le guillemet se double), dialecte `excel-fr` (point-virgule, virgule décimale, BOM), lecture caractère par caractère. Huit apps produisent des tableaux.

  **`./similarity`** — promu du `dedupe` de mister-family-map (Sørensen–Dice sur bigrammes), avec le verdict EXPLIQUÉ que miss-lookhouse appelle « scoring explicable ». La distance est injectée : kilomètres, écart de prix, différence de dates.

  **`./backend`** — promu de la sélection de family-map. Les ports de domaine ne se généralisent pas ; la mécanique autour, si : repli local obligatoire, migration port par port, et couverture rapportée.

  **`./realtime`** + `realtime/supabase`, `realtime/firebase`, `realtime/local` — NEUF ASSUMÉ. Six apps annoncent du temps réel, aucune n'est lisible depuis cette session. Le port porte ce que la plateforme impose : retrait exponentiel dispersé, rattrapage borné après coupure, sonde au réveil de l'onglet.

  **`./sparkline`** + `react/sparkline` — courbe, barres, jauge en SVG calculé, sans dépendance, avec l'alternative textuelle produite d'office. Un trou (`null`) n'est jamais un zéro.

## 3.19.0

### Minor Changes

- e12423b: Stockage tolérant, coffre chiffré, préchargement des routes, et un port de notifications push.

  **`./storage`** — PROMU. L'accès `localStorage` enveloppé de `try/catch` est recopié dans **7 apps sur 17**, la plus grosse duplication du relevé. La promotion ajoute `createStore(prefix)` : les seize apps sont servies depuis un seul domaine, donc un seul `localStorage`, et trois seulement préfixent leurs clés.

  **`./secure-storage`** — PROMU de `miss-supaboss/src/api/crypto/patVault.ts` (AES-256-GCM, clé PBKDF2-SHA-256 en mémoire seule). Ses limites sont reprises telles quelles : protège la fuite passive, **pas** un XSS actif. Le nombre d'itérations est relu depuis le coffre, pour qu'en relever la constante ne rende pas illisibles les coffres existants.

  **`./prefetch` et `./react/use-prefetch`** — NEUF, besoin constaté : les 17 apps découpent leurs routes en `lazy()`, aucune ne les préchauffe. Le précache du service worker ne couvre que la deuxième visite. Préchargement sur l'intention (pointeur, focus, doigt), coupé sur `saveData` et en 2G.

  **`./push` + `./push/firebase`, `./push/supabase`, `./push/webpush`** — NEUF ASSUMÉ : aucun code push n'existait dans les dépôts relevés. Livré comme un **port avec adaptateurs**, sur le modèle de `MapProvider` — le paquet n'impose aucun fournisseur. Rapporte _pourquoi_ le push est indisponible (dont le cas iPhone-en-onglet), ne redemande pas une permission déjà refusée, et désabonne côté serveur d'abord.

  Le volet **Logging** de la demande existait déjà (`./logger`), de même que l'offline, la mise à jour et les stratégies de cache (`./vite-pwa`, `./sw-update`).

## 3.18.0

### Minor Changes

- bedf85a: Catégorie `loisirs`, et un relevé d'adoption qui ne s'efface plus lui-même.

  **`loisirs` rejoint la taxonomie** (`CATEGORIES`, le type publié, les libellés fr et en de la vitrine). `mister-family-map` y passe : elle était rangée dans `outils` « faute de mieux », un pis-aller assumé à son ajout. Un test tient désormais la règle — toute catégorie du catalogue doit porter ses trois libellés, faute de quoi la facette affiche un identifiant brut sans que rien ne le signale.

  **`npm run adoption` fusionne au lieu de remplacer.** Lancé sans les dépôts des apps clonés à côté, il écrivait `measured: 1` et effaçait le relevé des seize autres — 1187 lignes en une commande, sans un mot. Un relevé partiel n'est pas un relevé plus récent : c'est une vue partielle du même objet. Les apps mesurées écrasent leur propre entrée, les autres gardent la leur, et chaque entrée porte son `measuredAt`. `--replace` reste possible et refuse de réduire la couverture sans `--force`. La logique vit dans `scripts/adoption-merge.mjs`, éprouvée par six tests.

  Le relevé passe ainsi à **17/17 apps**, pour la première fois complet.

## 3.17.1

### Patch Changes

- fd2b41a: Carte : un `moveend` qui ne déplace rien n'est plus annoncé comme un déplacement.

  Les deux moteurs émettent `moveend` lors d'un **redimensionnement du conteneur** — Leaflet par `invalidateSize`, MapLibre par son observateur de taille — en rapportant le centre inchangé. Une app qui recopie `onViewportChange` dans un formulaire y voyait la saisie de l'utilisateur écrasée par le centre de départ, sans que personne n'ait bougé la carte.

  Les adaptateurs mémorisent désormais la dernière vue annoncée, amorcée à la vue de montage, et ne relaient l'évènement que s'il dit autre chose. Nouveau prédicat `sameViewport(a, b)` dans `@mister-guiiug/dev-wpa-config/map`.

  Complète le correctif de la 3.15.0, qui n'avait retiré que l'émission au chargement.

## 3.17.0

### Minor Changes

- eddcc1e: `react/share-button` — le bouton « Partager », la suite de `share.js`.

  Le module a été promu ; les boutons, non. Quatre apps portent un `share.ts`, et
  chacune garde son bouton — trois réponses différentes à la même question : que
  montrer quand le partage natif n'existe pas et qu'on a copié à la place ? Rien du
  tout, un `window.alert`, ou un libellé qui ne revient jamais à son état initial.

  Ce que le composant tranche :
  - **L'annulation n'affiche rien.** `shareOrCopy` distingue `cancelled` de `failed`
    précisément pour ça ; afficher « échec » à quelqu'un qui a fermé la feuille de
    partage est faux.
  - **Le retour est annoncé.** La région `status` existe dès le premier rendu, vide
    tant qu'il n'y a rien à dire — insérée avec son texte, elle ne serait pas lue.
  - **L'état revient de lui-même** (`resetAfterMs`), sans quoi « Lien copié » ment au
    prochain regard.

  Trois libellés fr/en rejoignent `react/labels`, et `components.css` habille le
  bouton comme les autres du paquet (cible tactile de 2,75 rem comprise).

### Patch Changes

- eddcc1e: `applyUpdate` ne renvoie plus vers une route que le serveur ignore.

  Une app monopage déployée sur un hébergement statique — GitHub Pages, pour les
  dix-sept apps de la famille — n'a de fichier qu'à sa racine :
  `/mister-family-map/profil` n'existe pas côté serveur et ne répond que parce que le
  service worker la rattrape par son `navigateFallback`. Le chemin de purge
  désinscrivait le worker, **puis** rechargeait cette même URL : l'utilisateur
  tombait sur la page 404 de l'hébergeur.

  Reproduit sur un serveur statique sans repli : « Forcer la mise à jour » depuis
  `/profil` menait à `/profil?_t=…` et à « 404 — File not found ». Le défaut ne se
  voit pas en développement, où `vite preview` sert `index.html` pour n'importe quel
  chemin.

  La portée du worker qui contrôle la page est désormais relevée **avant** la
  désinscription, et sert de destination : c'est la seule URL dont on sait que le
  serveur sait la servir. Le chemin propre, lui, reste sur la page courante — le
  worker n'est pas touché, et rien ne justifie de faire perdre son écran à
  l'utilisateur. `reloadTo` garde le dernier mot.

## 3.16.0

### Minor Changes

- 40db19a: `mister-family-map` entre au catalogue de la famille.

  Dix-septième app : carte collaborative de sorties en famille, Supabase, maturité
  `alpha`. Elle apparaît donc dans la grille `FamilyApps` des seize autres, dans le
  tableau « Projets consommateurs » du README et dans la vitrine.

  Sa palette rejoint `themes.js`, **relevée** dans le `src/shared/styles/index.css` de
  l'app — qui exprime tout en OKLCH — et convertie en sRGB exact, pas approximée à vue.
  Le rôle `info`, absent de l'app, reporte le repli de `components.css` plutôt que
  d'inventer une couleur qu'elle n'utilise pas.

  Deux dérivés suivent : les comptes de persistance écrits en toutes lettres dans la
  vitrine passent de six à sept apps Supabase, et `showroom/adoption.js` voit son
  `total` suivre le catalogue — ce champ projette le catalogue, il ne mesure rien.
  Le relevé d'adoption de `mister-family-map` reste à faire : il exige les dix-sept
  dépôts clonés côte à côte.

### Patch Changes

- c2edd10: Le barrel `/react` déclare enfin `VersionProvider`, `useAppVersion` et `AppVersion`.

  `react/index.js` et `react/index.d.ts` sont deux listes tenues à la main, et rien ne
  les comparait. Les trois modules de version ont donc rejoint le barrel d'exécution
  sans rejoindre celui des types : l'import fonctionnait, `tsc` le refusait, et la
  première app à les consommer a dû passer par les sous-chemins.

  `npm run typecheck` ne pouvait pas le voir — il vérifie les fichiers du paquet, pas
  la correspondance entre deux listes dont l'une n'est lue que par les consommateurs.
  Un test compare désormais les exports d'exécution du barrel aux symboles que ses
  types déclarent, en résolvant les `export *` par le compilateur TypeScript lui-même.

## 3.15.0

### Minor Changes

- d2d982f: Carte : la vue initiale part par `onReady`, plus par `onViewportChange`.

  Les deux adaptateurs annonçaient la vue de départ par `onViewportChange` —
  `whenReady` côté Leaflet, `once('load')` côté MapLibre. Une carte qui finit de
  s'initialiser n'a pourtant rien déplacé, et confondre les deux fait d'elle un
  **second écrivain** de l'état qu'elle est censée refléter.

  Le défaut se voit sur une machine lente, donc jamais en développement :
  `mister-family-map` recopie ce callback dans le brouillon de son assistant
  « ajouter un lieu » ; sur un runner à WebGL logiciel, le `load` de la carte
  tombait après la saisie et le centre par défaut (46.6 / 2.4, le milieu de la
  France) écrasait les coordonnées tapées. La détection de doublons cherchait
  alors à 400 km du lieu visé, et le parcours critique échouait trois fois sur
  trois — uniquement en CI.
  - `onViewportChange` ne signale plus que les déplacements réels.
  - `onReady` livre la vue initiale, une fois, quand la carte est prête : c'est
    ce qu'il faut pour amorcer un zoom ou un regroupement de marqueurs.

  **Migration** : un écran qui s'appuyait sur la première émission pour connaître
  son zoom de départ doit désormais brancher `onReady`. Un écran qui n'utilisait
  `onViewportChange` que pour suivre l'utilisateur n'a rien à changer — et cesse
  d'être écrasé.

## 3.14.0

### Minor Changes

- 31dea9c: Affichage et gestion de la version côté frontend.

  Le paquet réclamait une version qu'il ne savait pas produire : `installObservability`
  attendait `context.version`, les cinq modules de mise à jour pilotaient une bascule de
  service worker sans jamais nommer un numéro, et `pwaSeoPlugin` proposait un `iconQuery`
  recopié à la main. Quatre sous-chemins ferment le circuit.
  - `./vite-version` — `versionPlugin()` : `__APP_VERSION__` / `__APP_BUILD_TIME__` /
    `__APP_COMMIT__` par `define`, `globalThis.__DWC_BUILD__` posé dans le `<head>` (le
    seul chemin qu'un module de `node_modules` puisse lire), et `version.json` à la racine
    du build, servi aussi par `vite dev`. À placer **avant** `cspPlugin`.
  - `./version` — SemVer comparé (préversions comprises), `readBuildInfo`,
    `rememberVersion` (montée, rollback et première ouverture distingués) et
    `fetchAppVersion`, qui ne lève jamais. Sans React ni module virtuel.
  - `./react/version` — `VersionProvider` / `useAppVersion` : version courante,
    précédente et publiée. Sans `checkEvery`, aucune requête n'est émise.
  - `./react/app-version` — `AppVersion` : le numéro affiché, « mis à jour vers X » après
    une bascule réussie, « version Y disponible » en région `status`.

  Trois modules existants s'y raccordent, sans rupture :
  - `installObservability` renseigne seul `version`, `buildTime` et `commit` dans le
    contexte de session ; un `context` explicite garde le dernier mot.
  - `AppFooter` accepte `version` (opt-in) ; absent, le rendu est inchangé.
  - `pwaWorkbox` exclut `version.json` du précache — figé, il rendrait éternellement la
    version du build qui l'a figé.

## 3.13.0

### Minor Changes

- c75a066: feat(correlation, logger, map) : relier les canaux d'observabilité, et rendre
  l'adaptateur MapLibre utilisable en développement

  **`/correlation`** — le socle portait déjà quatre canaux (frontière d'erreur,
  journal local, Sentry, télémétrie) qui décrivaient le même incident sans
  pouvoir être rapprochés. `installCorrelation()` pose un identifiant unique dans
  les quatre : contexte de session des erreurs, en-têtes `X-Correlation-Id` /
  `X-Session-Id` des requêtes sortantes (`withCorrelation(fetch)`), propriété
  `correlation_session_id` de la télémétrie (opt-in), et référence affichée par
  `ObservabilityBoundary` pour que l'utilisateur puisse la citer.

  Pas de contexte asynchrone implicite : le navigateur n'a pas d'`AsyncLocalStorage`,
  et une corrélation « courante » en variable de module serait fausse dès deux
  requêtes concurrentes. L'identifiant de session est implicite, celui de requête
  explicite.

  **`/logger`** — journal à niveaux (`createLogger`, `setLogLevel`) écrivant dans
  le **même** fil d'Ariane que `breadcrumb` : pas de second tampon ni de second
  transport, mêmes masquages, et chaque ligne estampillée de son origine et de
  l'identifiant de corrélation.

  **`pwaSeoPlugin` exclut `/map/maplibre` du pré-bundling** — l'adaptateur résout
  l'URL de son worker par le suffixe `?worker&url`, que le pré-bundling des
  dépendances ne sait pas interpréter : `vite dev` refusait de démarrer sur
  `[UNLOADABLE_DEPENDENCY]` alors que le build de production fonctionnait.
  L'exclusion rejoint celle de `react/observability`, déjà portée par ce plugin
  pour la même famille de panne — les apps qui utilisent `pwaSeoPlugin` n'ont
  rien à changer, et celles qui avaient écrit l'exclusion à la main peuvent la
  retirer.

### Patch Changes

- 100da27: fix(correlation) : l'identifiant arrivait masqué, et le câblage ne produisait rien

  Deux défauts du module `/correlation`, invisibles aux tests et constatés en
  faisant tourner une app réelle :
  - **La clé était masquée.** `correlationContext()` renvoyait
    `correlationSessionId` — or le motif de `redact` couvre `session`. Dans le
    contexte des erreurs, donc dans Sentry, l'identifiant arrivait sous la forme
    `[masqué]` : exactement ce que le module est censé apporter, annulé. La clé
    devient `correlationId` (et la propriété de télémétrie `correlation_id`).
  - **Le module était dupliqué.** `/correlation` et `/logger` importent
    `react/observability`, qui est exclu du pré-bundling. Un module pré-bundlé
    embarquant sa copie de ce qu'il importe, il existait DEUX contextes de
    session : celui que la corrélation renseignait n'était pas celui que les
    erreurs lisaient, et `installCorrelation()` ne produisait rien —
    silencieusement. Les deux sous-chemins rejoignent donc l'exclusion.

  Règle générale qui en découle, écrite dans `vite-pwa-base.js` : **ce qui
  importe un singleton exclu doit être exclu aussi.**

  Deux tests de non-régression : l'identifiant survit à `redact`, et les
  sous-chemins à état sont bien exclus.

## 3.12.0

### Minor Changes

- b281be2: Le paquet mesure enfin son adoption — et ce qu'il découvre change la suite.

  **Le relevé.** `npm run adoption` extrait ce que les seize apps importent
  RÉELLEMENT du paquet, et ce qu'elles recopient encore à côté. La couche
  outillage est adoptée : `vitest-base` 14/16, l'observabilité 13, Playwright et
  `vite-pwa-base` 12, `vite-csp` 9. La couche interface ne l'est pas : sur tout
  `/react`, seuls `FamilyApps` (13) et `ErrorBoundary` (9) sont importés.
  `Button`, `Sheet`, `EmptyState`, `Badge`, `Stat`, `Skeleton`, `AppFooter` sont
  à **zéro** — publiés le 10 août, pendant que quatre à sept apps en gardent une
  réimplémentation. Le README porte désormais ce tableau, engendré : un document
  qui présente un export comme la manière de faire sans dire que personne ne
  l'utilise laisse croire à une adoption qui n'existe pas.

  **Deux props manquantes, trouvées en comparant les API.** La migration de
  miss-uwh a buté sur du concret. `Sheet` n'avait pas de `footer` : miss-uwh en
  passe un dans **quinze de ses vingt-trois feuilles**, avec le motif écrit dans
  son code — « reste TOUJOURS visible même quand le corps défile (essentiel sur
  mobile pour les formulaires longs) ». Le panneau devient donc une colonne dont
  le CORPS défile, le pied restant épinglé. Et `EmptyState` n'acceptait qu'une
  `description` en chaîne, là où la copie de miss-uwh ne prend que des
  `children` : une liste, un lien, deux paragraphes. Les deux étaient des
  empêchements réels, pas des préférences.

  **Quatre modules promus, mesurés.**

  `./download` — **douze apps sur seize** recopient la même danse
  `createObjectURL` + ancre + `click()` + `revokeObjectURL`. Deux n'attachent pas
  l'ancre au document, ce qui ne déclenche rien sur Firefox ; d'autres oublient
  `revokeObjectURL` et fuient à chaque export. Ici l'ancre est attachée puis
  retirée, et l'URL révoquée dans un `finally`.

  `./share` — quatre apps, trois `shareOrCopy`. Elles se contredisent sur
  l'annulation : mister-qowa rend `'failed'` quand l'utilisateur ferme la feuille
  de partage, et affiche donc « échec » à quelqu'un qui a changé d'avis.
  `'cancelled'` devient une réponse à part entière. `currentAppUrl()` reprend
  l'`appUrl()` recopié **à l'identique dans six apps**.

  `./web-vitals` — **les quatre copies sont cassées**. Elles déclarent
  `web-vitals: ^4.2.0` (résolu en 4.2.4 dans les quatre verrous) et appellent
  `onFID`, retiré en v4.0. Le code enregistre CLS, lève sur `onFID`, et le
  `try/catch` qui entoure les cinq appels avale l'erreur : FCP, LCP et TTFB ne
  sont **jamais enregistrés**. Ces apps croient mesurer cinq métriques, en
  mesurent une, et le disent dans une console que personne ne lit. Ici `onINP`
  remplace `onFID`, chaque métrique est enregistrée séparément, et la fonction
  rend la liste de celles qui ont réellement pris.

  `react/theme-toggle` — cinq apps, 18 à 73 lignes. Deux oublient
  `type="button"`, si bien que changer de thème soumet le formulaire ; une seule
  pose `aria-pressed` ; et **les cinq réduisent le thème à deux états**, rendant
  « système » inatteignable une fois qu'on en est sorti. Celui-ci parcourt les
  trois états de `useTheme` ; `states={['light','dark']}` retrouve la bascule
  mesurée, et alors `aria-pressed` réapparaît.

- c8cbdee: Cinq domaines montent d'un cran : ils avaient leurs pièces, pas leur assemblage.

  **Observabilité — la couche la plus adoptée (13/16), et la plus recopiée.** Les
  treize apps ouvrent leur `main.tsx` par les deux mêmes lignes, et neuf y
  ajoutent le même troisième geste : `recordError` recâblé à la main dans le
  `onError` de la frontière d'erreur. `installObservability()` fait les trois, et
  prend au passage `initWebVitals` — mesurer ce qui casse et mesurer ce qui rame
  sont le même sujet, relayés au même endroit. `ObservabilityBoundary` tient le
  branchement que quatre apps ne font pas du tout : miss-dice, miss-uwh,
  mister-doc et mister-qowa montent leur propre frontière, qui ne relaie rien —
  leur écran blanc n'est enregistré nulle part.

  **Et un défaut du paquet lui-même.** Le journal d'erreurs écrivait le `context`
  dans `localStorage` **sans le masquer**, alors que `redact` avait été écrit pour
  ce cas précis — son propre commentaire dit « Pensé pour `react/observability` ».
  Une valeur de formulaire, un jeton, une adresse y atterrissaient en clair.
  `setRedactKeys` ajoute les clés propres à une app.

  **Thèmes — treize scripts anti-FOUC recopiés à la main.** Treize apps sur seize
  portent un script de thème _inline_ dans leur `index.html`, de dix à
  trente-trois lignes, tous différents. Il doit rester inline et synchrone, donc
  hors de portée d'un module — sauf que `pwaSeoPlugin` transforme déjà
  `index.html`. `themeBootScript()` l'engendre, `pwaSeoPlugin({ themeBoot: true })`
  l'injecte, et `cspPlugin` le hache sans réglage (vérifié de bout en bout).

  `ThemeProvider` relie enfin les quatre pièces — palette du catalogue, valeurs,
  état, contrôle — et **referme un défaut introduit hier** : `ThemeToggle`
  appelait `useTheme()` pour son compte, si bien qu'une app appelant aussi
  `useTheme()` avait deux instances écrivant `data-theme` sur `<html>`. C'est
  exactement le piège que le catalogue documente à l'entrée `useTheme`. Sous le
  fournisseur il n'y a plus qu'un écrivain ; hors fournisseur, la bascule reste
  autonome.

  **Mise à jour — `registerSW` n'est plus donné qu'une fois.** Quatre pièces
  demandaient chacune leur câblage ; une app posant le bandeau ET le bouton
  passait `registerSW` deux fois. `AppUpdates` enregistre, rend le bandeau et
  publie l'état : `UpdateButton` posé dans un écran de réglages profond ne reçoit
  plus rien. `checkEvery` est promu de mister-qowa, seule app à vérifier
  périodiquement — sans quoi une PWA installée ouverte plusieurs jours ne
  découvre une version qu'au prochain démarrage à froid, et le bandeau
  n'apparaît jamais.

  **Icônes — un contrat de rôles, pas un jeu d'icônes.** Dix apps sur seize
  dépendent de `lucide-react`, règle famille écrite dans le README ; le paquet
  dessinait ses propres SVG. Dans ces dix apps, la croix du `Sheet` ne ressemblait
  à aucune autre croix de l'écran. `IconsProvider` laisse l'app fournir le dessin
  d'un rôle (`close`, `light`, `repo`…) ; les SVG maison restent le repli, donc
  une app sans lucide ne change de rien.

  **Rive — le runtime s'injecte.** Trois apps déclarent Rive, avec **deux runtimes
  différents** : `@rive-app/react-canvas` (mister-molkky, miss-badminton) et
  `@rive-app/react-webgl2` (miss-genius). Le module n'en connaissait qu'un —
  miss-genius ne pouvait donc pas l'utiliser et a écrit son propre lecteur.
  Adoption du composant du paquet : zéro sur trois. `loader` porte désormais ce
  choix, et le `lazy()` est mémorisé par loader — le recréer à chaque rendu
  rechargerait le WASM et perdrait l'animation en cours.

  327 tests, contre 311.

- 5bd1bff: Six domaines montent d'un cran, et la mesure d'audience existe enfin.

  Tout ce qui suit part d'une mesure sur les seize apps consommatrices, pas d'une
  intuition. Aucun changement de rupture : chaque ajout est facultatif, et une app
  qui ne touche à rien obtient exactement ce qu'elle avait — à une exception près,
  signalée en fin de note.

  **Internationalisation — 78 formatages ignoraient la langue choisie.** 27
  constructions `Intl.*('xx-XX', …)` et 51 appels `toLocale*('fr-FR')` dans la
  famille : l'utilisateur bascule en anglais, les libellés changent, les nombres
  et les dates restent français. La cause n'était pas la négligence — le contexte
  de `createI18n` rendait la langue mais aucun formateur. Il rend désormais `fmt`
  (`number`, `currency`, `percent`, `date`, `dateTime`, `relative`, `bytes`,
  `list`, `plural`), déjà lié à la locale courante ; il pose `<html dir>`, absent
  partout ; il appelle `setDefaultLocale`, si bien que `format.js` suit la langue
  **même appelé sans locale** ; et il pose lui-même `LabelsProvider`, câblage que
  rien ne rappelait. Nouvelles options : `localeTags`, `currency`, `labels`.

  **Accessibilité — 38 dialogues, 3 pièges de focus.** Le comportement existait,
  enfermé dans `Sheet` via un hook interne, donc inatteignable pour les
  trente-cinq dialogues que les apps écrivent elles-mêmes. `react/a11y` l'expose :
  `useFocusTrap`, `useEscape`, `useScrollLock`, `AnnouncerProvider` /
  `useAnnouncer` (une seule région vivante, contre 66 attributs `aria-live`
  dispersés), `SkipLink` (trois apps en ont un), `VisuallyHidden`. `tokens.css`
  gagne `.dwc-sr-only` — redéfini dans cinq feuilles de style, absent des onze
  autres — `.dwc-skip-link` et un bloc `prefers-reduced-motion`. `Sheet` et
  `ConfirmDialog` reposent maintenant sur ces primitives, à comportement égal.

  **Thèmes — six clés de stockage, dix barres système figées.** `'theme'` (quatre
  apps), `'lh_theme'`, `'mc-theme'`, `'mister-doc:theme'`, `'mister_puzzle_theme'`
  face au `'dwc_theme'` du paquet : adopter le socle perdait la préférence de
  chaque utilisateur, une fois, en silence. `legacyKeys` (sur `themeBootSource`,
  `useTheme` et `ThemeProvider`) lit l'ancienne clé et réécrit sous la neuve.
  `pwaSeoPlugin({ themeColor })` remplace la balise `theme-color` de l'index par
  deux balises `media` qui suivent le thème système dès le premier rendu, et
  `ThemeProvider` en pose une sans `media` pour le choix explicite contraire.

  **Observabilité — le transport était là, le contexte manquait.** Treize apps
  initialisent Sentry, six seulement renseignent un contexte, et 59
  `console.error`/`warn` ne quittent jamais le navigateur. Ajoutés :
  `setSessionContext`, `breadcrumb` / `getBreadcrumbs` (tampon de vingt entrées,
  **en mémoire seulement**), `captureConsole` (enveloppe la console, ne la
  remplace pas), et le hook `useRouteBreadcrumbs`. Tout est masqué avant d'être
  écrit — y compris les arguments objets d'un `console.warn`. Le relais Sentry
  reçoit désormais le contexte **masqué** ; il recevait le contexte brut.

  **Icônes — 149 symboles, zéro adoption.** `lucideIconSet` branche un jeu
  complet en une ligne (`aria-hidden` sauf nom explicite, `focusable="false"`,
  poids de trait commun), sans que le paquet dépende de `lucide-react`. Corrigé
  au passage : `<Icon aria-label="…">` rendait une icône à la fois nommée et
  masquée, donc muette.

  **Rive — aucun `.riv` n'existe.** `find -name '*.riv'` renvoie zéro fichier sur
  les seize dépôts, alors que trois apps déclarent un runtime. Le repli est donc
  le cas nominal : `RiveAnimation` affiche son `fallback` si le runtime manque, si
  le fichier manque ou si le rendu échoue, au lieu de faire disparaître l'écran ;
  `onError` permet de le remonter ; un `src` neuf redonne sa chance au chargement.

  **Mesure d'audience — le tag était posé, la mesure n'existait pas.** Neuf apps
  portent les marqueurs `__ANALYTICS_*__`, trois ont recopié un extrait `gtag` en
  dur, sept n'ont rien — et aucune n'envoie d'événement ni de vue de page après le
  chargement initial. Nouveau module `analytics` : `initAnalytics`,
  `setAnalyticsConsent`, `trackEvent`, `trackPageView`, `setUserProperties`, plus
  le hook `usePageViews`. **Rien n'est injecté avant le consentement** : ni
  script, ni requête, ni cookie. Les fragments de build sont désormais précédés
  d'un `gtag('consent', 'default', …)` où tous les signaux sont `denied` — seule
  position où le mode consentement en tient compte (`consent: false` restaure
  l'ancien comportement). GA4 est configuré avec `send_page_view: false`, pour que
  la page d'entrée ne soit pas comptée deux fois.

  **Le seul changement de sortie visible.** `formatBytes` traduit son unité
  (`1.4 MB` en anglais, au lieu du `1,4 Mo` figé par un tableau écrit en dur) et
  sépare le nombre de l'unité par une espace fine insécable — le séparateur que
  `formatNumber` produit déjà pour les milliers, et dont cette fonction était la
  seule à s'écarter parce qu'elle assemblait sa chaîne à la main. Une comparaison
  de chaînes écrite avec une espace ordinaire échoue donc et doit être ajustée.

## 3.11.0

### Minor Changes

- 3fbb0dc: Trois composants promus, la mise à jour rationalisée, et un dictionnaire fr/en.

  **Trois composants que sept apps avaient déjà écrits chacune de leur côté.**
  `ConfirmDialog` existe dans sept apps sur seize, en sept fichiers différents —
  trois disent explicitement remplacer `window.confirm`. Elles se contredisent sur
  le point le plus lourd : mister-quota met `autoFocus` sur le bouton de
  CONFIRMATION, si bien qu'une frappe sur Entrée supprime, quand mister-doc et
  mister-qowa documentent le choix inverse. C'est celui-ci qui est repris. S'y
  ajoutent le rôle `alertdialog` (deux copies sur sept), un nom accessible (le
  `role="dialog"` de mister-quota était posé sur le fond, sans étiquette), et
  `loading` — miss-uwh enchaînait `onConfirm()` puis `onClose()`, ce qui interdit
  toute confirmation asynchrone.

  `Toast` : six piles maison, six durées, trois défauts communs. miss-supaboss et
  mister-footcoach posent `aria-live` sur le conteneur ET `role="status"` sur
  chaque message, qui est donc annoncé deux fois ; miss-carbook n'en affiche qu'un
  à la fois, le précédent disparaissant sans avoir été lu ; mister-doc et
  mister-footcoach ne nettoient jamais leurs `setTimeout`. La version promue monte
  deux régions vivantes en permanence, borne la pile en faisant céder le plus
  ancien, et suspend le compte à rebours au survol et au focus — ce qu'aucune des
  six ne faisait.

  `BottomNav` : sept apps, quatre défauts d'accessibilité. Trois `<nav>` sans nom ;
  quatre onglets courants distingués par la seule couleur, invisible en contraste
  forcé ; une pastille nommée par `aria-label` sur un `<span>`, donc muette
  (miss-lookhouse) ; un bouton « Plus » sans `aria-expanded` (mister-footcoach,
  alors que miss-contraction pose les deux). Le composant est agnostique de
  routeur : `linkComponent` + `hrefProp`.

  **La mise à jour cesse d'être un bouton mort.** Six apps portent un bouton
  « Forcer la mise à jour », avec six mécaniques. `mister-molkky` documente le
  symptôme : sans worker EN ATTENTE, `updateServiceWorker(true)` ne fait
  strictement rien. miss-genius et miss-uwh, elles, postent `SKIP_WAITING` puis
  rechargent dans la foulée — l'activation étant asynchrone, la page rechargée
  peut encore être servie par l'ancien worker. Nouveau module `./sw-update`, sans
  React ni module virtuel : il attend `controllerchange` avant de recharger, et
  bascule sur la purge du Cache Storage quand aucun worker n'attend. Chaque appel
  aux API service worker est plafonné (elles pendent sur iOS en mode autonome), et
  une minuterie de secours recharge quoi qu'il arrive. `localStorage`,
  `sessionStorage` et IndexedDB ne sont jamais touchés.

  Conséquence : `useUpdatePrompt` reçoit `registerSW` en paramètre au lieu de
  l'importer en dur. Les deux modules de mise à jour **rejoignent le barrel** et
  sortent de la liste d'exclusion de la CI — il n'y reste qu'un module hors
  contexte, contre trois. Nouveau `UpdateButton` pour l'écran de réglages, qui n'a
  besoin de rien.

  **Onze libellés sortent du code.** Ils étaient codés en dur en français dans six
  composants, tous surchargeables par prop, mais sans aucun pont avec `createI18n`
  que huit apps utilisent : chacune recâblait les mêmes chaînes à la main.
  `LabelsProvider` / `useLabels` posent trois niveaux — la prop l'emporte, puis le
  contexte, puis le français — de sorte qu'une app qui ne fait rien obtient
  exactement ce qu'elle avait avant. Le contexte est séparé de `createI18n` à
  dessein : celui-ci est isolé par app, le paquet ne peut pas le lire. Et `plural`,
  sur `Intl.PluralRules`, remplace le ternaire `n > 1` qui donne « 0 éléments » en
  français.

  **Au passage.** Échap, piège de focus, restitution et verrou de scroll sortent de
  `Sheet` dans un `use-dialog.js` interne, partagé avec `ConfirmDialog` — recopier
  ces quatre-vingts lignes aurait été l'erreur que le paquet reproche aux apps. La
  garde de `components.css` sur les bordures transparentes ne voyait pas les
  raccourcis directionnels (`border-block-start`), elle les voit maintenant ; le
  harnais de test n'exposait pas `location`, ce qui rendait `sw-update` intestable.
  265 tests, contre 213 : 52 de plus, dont une bonne moitié reproduit un défaut
  relevé dans une app nommée avant de vérifier qu'il est refermé.

- 0e63a1a: Deux modules recopiés sont promus — en corrigeant ce qu'ils avaient faux.

  **`./format`.** Six apps ont un `format.ts`, et **trois portent exactement la
  même liste de dix fonctions** (miss-carbook, miss-contraction, mister-puzzle) :
  du copier-coller, pas une convergence. `Intl.NumberFormat` apparaît dans treize
  apps sur seize. Trois défauts tombent à la promotion : une valeur non finie
  affichait « NaN € » et rend désormais une chaîne vide ; `slugify` s'appuyait sur
  `[^\w-]` pour faire tomber les diacritiques — un effet de bord — et laissait
  « bonjour- » pour « Bonjour ! » ; `formatRelativeTime` prend une référence de
  temps, donc se teste.

  **`./security`.** Trois apps portent un `src/utils/security.ts`, dont **deux
  identiques à l'octet**, et dont l'en-tête dit déjà « Utilitaires de sécurité pour
  tous les projets ». Deux corrections de fond : `sanitizeHtml` créait un élément
  DOM pour lire son `innerHTML` — inutilisable en test Node, en service worker ou
  en rendu serveur, et le nom promettait un nettoyage qui n'a jamais eu lieu ; elle
  devient `escapeHtml`, pure, avec sa limite écrite. Et `isBotRequest`, qui
  reniflait l'agent utilisateur, n'est pas reprise : un agent se déclare ce qu'il
  veut.

  **Un déni de service, dans la fonction la plus anodine.** `isValidEmail`
  utilisait `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`, dont les deux dernières classes se
  recouvrent : un point appartient à `[^\s@]`. Sur une saisie qui ÉCHOUE, le
  moteur explore chaque découpage possible — 19 ms pour 4 ko, **1 s pour 32 ko**,
  ×4 à chaque doublement. Un champ où l'on colle une adresse suffisait à figer
  l'onglet. La validation se fait désormais en un seul parcours, sans expression
  régulière, avec le même verdict sur onze cas limites. Le test échoue en 3 974 ms
  sur l'ancienne version.

- c85f4ae: feat(map) : socle cartographique multi-moteurs derrière un port `MapProvider`

  Nouveaux sous-chemins :
  - `/map` — agnostique du moteur : port `MapProvider`, sources de tuiles
    (`osmRasterTiles`, `vectorTiles`), regroupement par grille (`clusterByGrid`,
    `clustersToMarkers`, `isClusterId`) et helpers d'intégration
    (`mapCspDirectives`, `mapTileRuntimeCaching`).
  - `/map/leaflet` — adaptateur Leaflet (peer optionnelle `leaflet`).
  - `/map/maplibre` — adaptateur MapLibre GL (peer optionnelle `maplibre-gl` ^6).

  Le moteur se choisit **par l'import** : un seul adaptateur est embarqué. Il est
  chargé paresseusement au montage, donc les modules restent importables côté
  serveur et le poids n'est téléchargé que si une carte s'affiche.

  Trois pièges de production sont pris en charge par le paquet : l'URL du worker
  MapLibre (introuvable en prod alors que le dev fonctionne), les tuiles chargées
  par `fetch` qui relèvent de `connect-src` et non d'`img-src`, et les échecs de
  tuiles qui ne doivent jamais faire échouer le montage.

- 7f841e3: Les cinq chantiers prioritaires de l'audit du 23/08/2026.

  **Une perte d'écriture, dans le seul module sans test.** `useOfflineMutationQueue`
  gardait un instantané de la file et réécrivait `instantané.slice(1)` après chaque
  envoi : une mutation ajoutée pendant le rejeu était écrasée, sans erreur. Le
  rejeu relit désormais le stockage à chaque itération et retire par identifiant.
  Trois défauts du même module tombent avec : tête de file bloquante (quarantaine
  après `maxAttempts`), croissance sans fin (`maxQueueSize`, refus visible plutôt
  que perte silencieuse), `JSON.parse` non validé. Ces sept hooks n'avaient aucun
  test — la suite rendait en HTML statique, où aucun effet ne s'exécute. D'où un
  harnais DOM et 25 tests, dont le premier reproduit la perte. 123 → 194 tests.

  **Le contrat de couleur est livré.** `components.css` lisait 93 `var(--dwc-*)`
  sans qu'aucune valeur ne soit fournie : une seule app sur seize définissait le
  contrat, ce qui explique son taux d'adoption de 1/16. `tokens.css` donne les
  valeurs, claires et sombres, sans couleur de marque, pour les trois états de
  thème. Le contraste est calculé en test, pas affirmé — et ce calcul a révélé que
  `--dwc-border` bordait à la fois les cartes et les champs de saisie, dont le
  pourtour demande 3:1 (WCAG 1.4.11). D'où `--dwc-border-strong`, quinzième
  variable du contrat.

  **Les seize palettes sont publiées.** Elles ne vivaient que dans le showroom, qui
  n'est pas dans `files` : le paquet ignorait ce que sa vitrine savait. Nouvel
  export `./themes` avec `themeById` et `brandColor` — de quoi engendrer un
  `theme_color` au lieu de le recopier (cinq manifests sur treize avaient divergé).

  **La couche PWA existe enfin.** `vite-pwa-base` ne contient rien de PWA : c'est
  du SEO. Le relevé des seize apps montrait dix `prompt`, quatre `autoUpdate`,
  deux sans ; cinq `runtimeCaching` ; et quinze apps recâblant
  `virtual:pwa-register` à la main alors que le hook existe. `pwaBaseOptions()`
  donne la base, avec trois défauts assumés et testés : `registerType: 'prompt'`,
  aucune mise en cache d'API par défaut, couleurs lues dans `themes.js`.
  `vite-pwa-base` gagne l'alias `./vite-seo`, qui dit ce qu'il fait.

  **Deux protections qui n'en étaient pas.** `frame-ancestors` en `<meta>` est
  ignorée par les navigateurs : le template la portait, huit apps la passent au
  plugin. Elle est maintenant retirée avec un avertissement qui dit où la poser
  pour de vrai. Et `cspPlugin` + `pwaSeoPlugin`, documentés côte à côte, se
  cassaient mutuellement — `analytics: true` autorise exactement les hôtes que
  l'autre injecte.

  **Surface et outillage.** Un sous-chemin par module `react/` et
  `sideEffects: ["*.css"]` (le barrel seul empêchait tout élagage) ; ESLint sort
  des `dependencies` ; les trois greffons passent d'optionnels à requis, parce
  qu'`eslint-react` les importe sans garde ; le paquet se lint et se type-checke
  enfin (`npm run validate`), avec zéro erreur sous `strict` + `checkJs`.

  **Changements de comportement, sans adoptant mesuré.** `Button` en chargement
  pose `aria-disabled` au lieu de `disabled` (le focus ne retombe plus sur
  `<body>` ; le double-clic reste bloqué). `retryableQuery` ne réessaie plus les
  4xx définitifs et ajoute une gigue. `Sheet` est étiqueté par `aria-labelledby`.
  Aucune app n'importe ces trois symboles à ce jour.

- ab1e988: Vitrine des dépôts de la famille : catalogue à facettes, `FamilyApps` étendu, miroir engendré pour le showroom.

  **`apps-catalog` — quatre facettes et six helpers.** Chaque app porte désormais
  `category` (domaine éditorial), `backend` (persistance **relevée** dans son code)
  et `platform` (`web` par défaut, `desktop` pour l'app Electron). `backend` est
  laissé **absent** quand il n'a pas été relevé : un filtre qui affiche « non
  relevé » vaut mieux qu'une donnée devinée. Nouveaux exports `appById`,
  `sortApps`, `filterApps`, `countBy`, plus les constantes `MATURITIES`,
  `MATURITY_ORDER`, `CATEGORIES`, `BACKENDS`, `PLATFORMS`. La recherche de
  `filterApps` ignore les diacritiques (« molkky » trouve « Mölkky ») et exige
  tous les mots. Aucun champ existant n'a changé de forme.

  **`FamilyApps` — le dépôt devient atteignable depuis la carte.** Nouvelles props
  `showRepoLinks` (lien GitHub par carte), `sort` (`curated | maturity | name`) et
  `max` (coupe **après** le tri). `showRepoLinks` est opt-in : sans lui, le DOM
  produit est identique à celui des versions précédentes. Avec lui, la carte porte
  deux ancres **frères** — l'application et son dépôt —, jamais imbriquées. Chaque
  `<li>` expose les facettes du catalogue (`data-maturity`, `data-category`,
  `data-backend`, `data-platform`), stylables sans réimplémenter la grille.
  `components.css` habille les nouveaux sélecteurs `family-app-item` et
  `family-app-repo`, cible tactile de 2,75 rem comprise.

  **Showroom — une section « Les applications de la famille ».** Les seize dépôts
  en une grille : recherche, trois axes de filtres croisés affichant le compte
  qu'ils donneraient, tri, liens app + dépôt, et un bouton qui rhabille la page
  entière avec la palette de l'app. L'état de la vitrine entre dans l'URL, donc se
  partage. Les pastilles sont peintes avec la primaire réelle de chaque app :
  aucune icône distante, la page ne fait toujours aucune requête réseau.

  **Anti-dérive.** `npm run showroom:sync` (`scripts/sync-showroom.mjs`) engendre
  `showroom/apps.js` depuis le catalogue et recopie `components.css` ;
  `test/apps-catalog.test.mjs` refuse un miroir périmé et vérifie que les comptes
  annoncés par la section « Stack » (6 Supabase, 3 Firebase, 5 local-first)
  collent au champ `backend`.

- 3bfec7d: Vitrine, deuxième vague : ce que chaque dépôt consomme du paquet, relevé plutôt que déclaré.

  **`configs` — le chaînon manquant.** Chaque app du catalogue porte désormais la
  liste des sous-chemins du paquet qu'elle importe réellement, obtenue en
  cherchant `'@mister-guiiug/dev-wpa-config/…'` dans son code source. Nouveaux
  exports `CONFIG_SUBPATHS` et `countByConfig`, nouveau critère
  `filterApps({ config })`. Le relevé a immédiatement dit deux choses que
  personne n'avait écrites : `components.css` n'a **qu'un adoptant sur seize**
  (`miss-uwh`), et **`mister-quota` ne consomme rien du paquet** — la vitrine
  affirmait pourtant que les seize dépôts en étaient consommateurs.

  **Le tableau « Projets consommateurs » du README est engendré.** Il redisait à
  la main ce que le catalogue sait déjà, et avait déjà divergé sur la persistance
  de `miss-uwh`. `npm run sync` (ex-`showroom:sync`, désormais
  `scripts/sync-generated.mjs`) régénère quatre dérivés du catalogue : le miroir
  du showroom, la copie de `components.css`, ce tableau, et un bloc JSON-LD
  `ItemList` posé en dur dans le `<head>` — seize `SoftwareApplication` lisibles
  sans exécuter le script.

  **Recherche corrigée.** Taper « supabase » ne renvoyait qu'une carte, à côté
  d'une pastille annonçant « Supabase 6 » : la page se contredisait. Les facettes
  et les sous-chemins entrent dans le texte cherché, sous leur identifiant comme
  sous leur libellé traduit.

  **Vitrine.** Quatrième axe de filtre (« Consomme… », menu déroulant avec le taux
  d'adoption de chacun des dix-huit sous-chemins), vue **tableau** pour comparer
  les seize lignes d'un coup d'œil, ancre `#app-<id>` par application, bouton
  « copier le lien de cette vue », raccourci <kbd>/</kbd> vers la recherche, et le
  détail des sous-chemins par carte. La section « Démo » a perdu son menu
  d'applications : deux sélecteurs pour une seule bascule, treize apps d'un côté
  contre seize de l'autre — la vitrine est le seul sélecteur.

  **Palettes complètes.** `miss-dice`, `miss-ticket-pwa` et `mister-quota`
  rejoignent `themes.js` : seize apps, seize palettes. Les valeurs exprimées en
  `rgba()` sont composées sur le fond réel de l'app plutôt que choisies à vue, et
  `accent` répète `primary` là où l'app n'a qu'un ton de marque, plutôt
  qu'inventer une couleur.

  **Données vivantes.** `scripts/fetch-metrics.mjs` relève l'état réel des dépôts
  (version publiée, dernier push, dépôt archivé) et un workflow nocturne commite
  `showroom/metrics.js`. La page ne fait toujours **aucune requête réseau** : le
  relevé est posé sur `globalThis` par un `<script src>`, comme `themes.js`. Un
  fichier vide est un état valide, et c'est celui qui est livré.

  **Captures.** `npm run screenshots` cadre, normalise et convertit en WebP les
  applications déployées ; une capture déclarée remplace le monogramme sur sa
  carte et l'aperçu généré dans la section « Démo ». Aucune image n'est livrée
  avec cette version.

## 3.10.1

### Patch Changes

- 0ac413a: Showroom : catalogue cherchable, pièges par composant, arbres de décision,
  hooks. Aucun changement du contenu publié sur npm — `showroom/` n'est pas dans
  `files`.

  Le showroom montrait chaque composant isolément et ne répondait jamais à deux
  questions : **lequel prendre** quand plusieurs conviennent, et **comment on se
  trompe** avec celui qu'on a pris. Les deux se répondaient pourtant déjà dans le
  dépôt — en commentaires de `components.css`, en notes de version — c'est-à-dire
  partout sauf là où l'erreur se commet.
  - **32 pièges** répartis sur les 14 fiches, chacun adossé à un défaut constaté
    et chiffré : 7 apps sur 13 avaient réimplémenté `EmptyState`, les variantes
    `sm` locales descendaient à 32 px, une variante pleine de `Badge` échouait au
    contraste dans 11 thèmes sur 14, les copies locales de `Field` remplaçaient
    l'aide par l'erreur dans `aria-describedby`. Plus une note d'accessibilité par
    fiche.
  - **4 arbres de décision** de deux à quatre branches — au-delà, ce n'est pas
    l'arbre qui manque de place, c'est l'API qui est sous-spécifiée. Chaque
    recommandation est un lien vers la fiche du composant.
  - **Les 9 hooks du paquet**, qui n'apparaissaient nulle part dans sa propre
    vitrine alors qu'ils en sont près de la moitié de la surface React.
  - **Un catalogue cherchable** de 23 entrées, filtrable par catégorie.

  `test/showroom-catalogue.test.mjs` importe `react/index.js` et exige que tout
  export soit documenté ou nommément exclu — c'est ce qui a révélé l'absence des
  hooks. Il vérifie aussi la parité FR/EN piège par piège (longueur des listes
  comprise), la forme des arbres, et que chaque fiche a bien son emplacement dans
  la page.

  Deux défauts trouvés et corrigés en cours de route : reconstruire les boutons de
  filtre à chaque clic renvoyait le focus sur `<body>` — au clavier, on repartait
  en haut de la page ; et le lien de recommandation, peint en `--ds-primary`,
  tombait sous 4,5:1 dans 5 combinaisons thème × schéma sur 28. Son encre est
  désormais dérivée, comme celle des pastilles.

## 3.10.0

### Minor Changes

- 802db6b: `components.css` : contraste forcé et impression.

  Deux rendus que le fichier ne traitait pas, et que personne ne regarde. Ils
  remplacent les couleurs sans prévenir, alors que tout l'habillage repose sur des
  variables et des `color-mix()`.

  **Contraste forcé** (`forced-colors: active`). Trois régressions, vérifiées et
  non déduites. `transparent` n'est pas remplacé par le navigateur : le bouton
  primaire perdait son aplat et gardait un contour invisible — il devenait un
  texte flottant. `box-shadow` est supprimée : le panneau modal, seul composant
  sans bordure, se confondait avec son propre voile devenu opaque. Enfin le
  squelette de chargement et la pastille de synchro n'existaient que par leur
  couleur de fond. Le survol passe désormais par `Highlight` / `HighlightText`
  plutôt que par un `filter: brightness()` — non forcé, il délavait la palette
  choisie par l'utilisateur — et l'état désactivé par `GrayText` plutôt qu'une
  opacité, elle non plus pas forcée. Aucun `forced-color-adjust: none` : figer nos
  teintes reviendrait à passer outre le réglage.

  **Impression**. Les navigateurs suppriment les fonds mais gardent la couleur du
  texte : un libellé en `--dwc-primary-contrast` s'imprimait blanc sur blanc. Le
  texte posé sur un aplat repasse en encre système, les bannières d'installation
  et de mise à jour ne s'impriment plus, et les animations sont figées — un
  squelette s'imprimait à l'opacité qu'il avait au moment du rendu.

  Deux tests empêchent la récidive plutôt que de constater la présence des blocs :
  tout contour transparent doit avoir sa contrepartie en contraste forcé, et tout
  texte posé sur un aplat la sienne à l'impression.

  Showroom : bac à sable de props (aperçu et appel React réécrits ensemble),
  audit de contraste forcé avec émulation avant / après, feuille d'impression, et
  section Rive dans la stack.

## 3.9.0

### Minor Changes

- 361e02d: Lighthouse : ne plus publier le rapport sur un stockage public par défaut.

  Le reusable `pwa-lighthouse.yml` passait `temporaryPublicStorage: true` en dur :
  chaque run de PR poussait le rapport complet — dont la capture pleine page de
  l'application — dans un bucket GCP public, sans que le dépôt consommateur ait
  son mot à dire. Le rapport est désormais joint au run en artefact, et
  l'exposition publique devient un choix explicite via le nouvel input
  `public-report` (défaut `false`).

  Le template `.lighthouserc.json` bascule aussi son `upload.target` sur
  `filesystem` : l'action ignore ce bloc (elle force ses propres cibles), mais
  `lhci autorun` en local le lit, et publiait donc lui aussi sans prévenir.

  Aucun changement du contenu publié sur npm.

## 3.8.4

### Patch Changes

- 19c9c68: Showroom, UX vague 2 : copie, extraits d'usage, comparaison clair/sombre,
  échecs d'accessibilité actionnables, tableaux en cartes sur mobile.

  La page montrait le DOM produit et les sélecteurs à cibler, jamais l'appel du
  composant — c'est pourtant ce qu'on vient copier. Quatorze extraits React sont
  désormais injectés, chacun montrant les props qui comptent pour
  l'accessibilité. Tokens, sélecteurs, couleurs et extraits sont copiables.

  Les échecs de contraste ne se contentent plus d'un verdict : ils affichent les
  deux couleurs en cause, proposent la couleur corrigée la plus proche — en
  sachant distinguer les cas où c'est le FOND qu'il faut foncer, du blanc sur une
  couleur de marque ne se rattrapant pas par le texte — et se localisent d'un
  clic sur la page.

  Sept tableaux sur onze débordaient horizontalement en 375 px : il n'en reste
  qu'un, la matrice de boutons, dont l'aplatissement détruirait le croisement
  variantes × tailles.

  Aucun changement du contenu publié sur npm.

## 3.8.3

### Patch Changes

- d6ddbde: Showroom, UX : régions nommées, état partageable par lien, barre compacte sur
  mobile.

  Les neuf sections portaient zéro nom accessible — une page qui documente
  l'accessibilité annonçait neuf « region » anonymes. Elles sont désormais
  étiquetées par leur titre, et le nom suit la langue.

  L'état (thème, schéma, langue) vit dans l'URL, le stockage local ne servant
  plus que de mémoire entre deux visites. Sur une page dont le sujet est la
  comparaison de thèmes, ne pas pouvoir en envoyer un par lien était le manque
  le plus surprenant.

  Sur mobile, les réglages occupaient 243 px sur 812, soit 30 % du premier écran
  avant le moindre contenu. Ils passent derrière une divulgation : 101 px, 12 %.
  Le badge de breakpoint, qui est de la sortie de mesure, descend auprès de la
  liste des points de rupture.

  Aucun changement du contenu publié sur npm.

## 3.8.2

### Patch Changes

- 12a18e2: Showroom : chaîne d'outils d'accessibilité et galerie de démo par application.

  La section Accessibilité expose désormais les quatre filets successifs et ce
  que chacun attrape — `eslint-plugin-jsx-a11y` à l'écriture, axe-core en CI dans
  11 apps, Lighthouse CI qui bloque la PR sous 0,9 dans 12 apps, et le design
  system lui-même pour ce qu'un audit ne rattrape pas. Avec le rappel qu'axe-core
  ne détecte que 30 à 50 % des défauts.

  La galerie de démo laisse choisir une app : le showroom bascule dans son
  univers et un aperçu montre les composants partagés à ses couleurs. Ce sont des
  aperçus GÉNÉRÉS, dit explicitement, pas des captures. Une vraie capture déposée
  dans `showroom/screenshots/` et déclarée dans `screenshots.js` prend
  automatiquement leur place.

  Aucun changement du contenu publié sur npm.

## 3.8.1

### Patch Changes

- 2dac101: `pwaSeoPlugin` exclut désormais `react/observability` du pré-bundling Vite.

  Ce module charge Sentry (peer **optionnelle**) par un import dynamique au
  spécificateur volontairement non littéral, précisément pour rester
  inanalysable. L'optimiseur de dépendances replie malgré tout la concaténation
  en littéral — visible dans la sortie générée — et `vite:import-analysis` échoue
  alors à résoudre `@sentry/react` dans les apps qui ne l'ont pas installé :
  **500 sur toute la page en dev**, écran blanc. Le build de production n'était
  pas concerné, ce qui rendait le défaut d'autant plus déroutant.

  Trois apps avaient déjà écrit cette exclusion à la main, chacune de son côté.
  Elle appartient au paquet : c'est son propre module qui est en cause. Les apps
  qui n'utilisent pas `pwaSeoPlugin` doivent la déclarer elles-mêmes.

## 3.8.0

### Minor Changes

- fe19ce7: Catalogue famille : ajout de **Miss Lookhouse** (beta) et **Mister Qowa** (alpha).

  Les deux applications sont publiques, déployées sur GitHub Pages et consomment
  le preset partagé depuis un moment, mais n'apparaissaient dans le composant
  `FamilyApps` d'aucune autre app de la famille.

  `mister-qowa` n'a pas de `favicon.svg` à la racine (404 vérifié en production) :
  son entrée pointe sur `icons/icon.svg`. Les 15 icônes du catalogue ont été
  re-vérifiées en production à cette occasion — toutes répondent 200.

## 3.7.1

### Patch Changes

- 897f91b: `components.css` : neutralise l'attribut `hidden`.

  L'attribut `hidden` ne masque que via la feuille de style du navigateur — la
  moindre règle d'auteur posant un `display` le neutralise. Presque tous les
  composants habillés ici déclarent un `display`, si bien qu'une app basculant
  `hidden` (plutôt que de démonter le composant) voyait l'élément rester à
  l'écran. Symptôme observé : la feuille modale du showroom s'affichait par-dessus
  la page dès le chargement, alors qu'elle portait bien `hidden`.

  Une règle `[data-dwc][hidden] { display: none }` couvre tout le jeu. Elle est
  placée en dernier et un test l'y maintient : à spécificité égale, c'est l'ordre
  qui tranche.

## 3.7.0

### Minor Changes

- b05aeaf: Six primitives d'interface promues depuis les apps : `Button`, `TextField` /
  `SelectField` / `TextAreaField`, `Skeleton` / `SkeletonGroup`, `Sheet`, `Stat`,
  `Badge`.

  Aucune API inventée : chacune reprend ce sur quoi plusieurs apps avaient
  convergé (quatre d'entre elles avaient le même jeu de variantes de bouton, deux
  avaient le même fichier `Field` à la variable CSS près). La version partagée
  referme les trous d'accessibilité que chaque copie laissait passer :
  - `Button` — cible tactile de 2,75 rem à TOUTES les tailles, `aria-busy` +
    désactivation pendant `loading` (anti double-clic), `type="button"` par défaut ;
  - `Field` — `aria-describedby` référence l'aide ET l'erreur, au lieu de faire
    disparaître la consigne au moment où elle sert ;
  - `Skeleton` — barres `aria-hidden`, `role="status"` porté par le seul conteneur ;
  - `Sheet` — piège de focus, focus restitué à la fermeture, scroll de fond
    restauré, safe-area iOS ;
  - `Stat` — `<dl>/<dt>/<dd>`, tendance signalée par une flèche ET un libellé lu ;
  - `Badge` — axe `tone` sémantique × `variant`.

  `components.css` habille les six. Le texte des pastilles est **dérivé** du ton
  plutôt que pris brut : mesuré sur les 14 thèmes du showroom, un ambre ou un vert
  de marque posés tels quels tombaient à 2:1. Le mélange avec `--dwc-text` remonte
  le pire cas à 5,3:1 en conservant la teinte. Nouveau token de contrat
  `--dwc-info`.

  `react` et `react-dom` deviennent des devDependencies du paquet : les tests de
  rendu des composants étaient jusqu'ici toujours ignorés faute de dépendances, et
  ne prouvaient donc rien.

### Patch Changes

- c6038d7: Showroom : section **Stack** et bascule **français / anglais**.

  La section Stack est relevée dans le `package.json` et le code des applications,
  pas dans une note d'intention — Supabase (6 apps) / Firebase (3) / local-first
  (5) avec les fonctionnalités réellement appelées, la règle d'icônes
  `lucide-react`, Leaflet + OpenStreetMap pour la seule app qui cartographie, et
  l'outillage de test (Vitest 4, Playwright, axe-core, Browser Mode inutilisé).

  L'internationalisation ne duplique pas le français : il reste dans le HTML, et
  `showroom/i18n.js` ne porte que les autres langues. `test/showroom-i18n.test.mjs`
  refuse qu'un bloc reste sans traduction ou qu'une clé traîne sans emploi.

  Aucun changement du contenu publié sur npm : le showroom n'est pas dans `files`.

## 3.6.0

### Minor Changes

- da85dcd: Nouvel export opt-in `./components.css` : habillage prêt à l'emploi des
  composants `/react`.

  Les composants ne posent que des attributs `data-dwc` et restent non stylés — en
  pratique, 11 apps sur 13 ont réécrit à la main les mêmes 12 à 23 sélecteurs, et 7
  ont réimplémenté `EmptyState` plutôt que d'habiller celui du paquet.

  `@import '@mister-guiiug/dev-wpa-config/components.css'` donne une base correcte
  en clair comme en sombre sans aucune configuration (replis via les couleurs
  système CSS `Canvas` / `CanvasText` / `GrayText`, qui suivent `color-scheme`, et
  `light-dark()` pour les quatre tons d'état). Pour passer aux couleurs de l'app,
  brancher le contrat `--dwc-*` : treize variables, une fois.

  Aucune couleur de marque n'est imposée et rien n'est verrouillé : tout est en
  `@layer components`, donc les utilitaires Tailwind et le CSS non « layered » de
  l'app l'emportent. Toutes les commandes respectent la cible tactile de 2,75 rem.

  Additif : aucun changement sur les exports existants.

## 3.5.2

### Patch Changes

- `eslint-react` : les règles jsx-a11y que `recommended` désactive restent désactivées.

  Le passage « toutes les règles a11y en `warn` » de la 3.5.0 mappait **toutes** les
  clés de `jsxA11y.flatConfigs.recommended.rules` vers `warn`, y compris les deux que
  le plugin met délibérément à `off` : `label-has-for` (déprécié au profit de
  `label-has-associated-control`) et `anchor-ambiguous-text`.

  Conséquence chez les consommateurs : `label-has-for` exige `nesting` **ET** `id`, donc
  tout `<label>` enveloppant son champ — motif pourtant parfaitement accessible et
  recommandé — remontait en warning. 12 faux positifs sur mister-qowa à lui seul.

  Les niveaux `off` de `recommended` sont désormais préservés ; les autres règles
  restent en `warn` comme prévu.

## 3.5.1

### Patch Changes

- `tailwind-preset` : breakpoints repassés en **rem** (`40/48/64/80rem`) au lieu de px.

  Les valeurs px (`640/768/1024/1280`) écrasaient les défauts rem de Tailwind 4 : une
  fois le preset importé, `sm:` / `md:` / `lg:` / `xl:` compilaient en
  `@media (width>=640px)` au lieu de `@media (width>=40rem)`, et ne suivaient donc plus
  la taille de police par défaut du navigateur (régression d'accessibilité pour qui
  agrandit sa police). Les nouvelles valeurs sont strictement équivalentes aux
  anciennes quand la racine vaut 16 px — aucun changement visuel dans le cas nominal.

  `tailwind-preset.js` (export informationnel) est réaligné sur le `.css`.

## 3.5.0

### Minor Changes

- 35068c5: `eslint-react` : ajout de `eslint-plugin-jsx-a11y` (config `recommended`), toutes
  les règles ramenées à `warn`.

  Capte les violations d'accessibilité au **lint** (en amont du filet e2e axe-core),
  sans bloquer la CI. Trajectoire d'adoption identique aux règles React Compiler :
  remonter en `error` par app une fois les warnings résorbés (cf. README, section
  « Accessibilité »). Le plugin est déclaré en `dependencies` (bundlé) + peer
  optionnelle, comme `react-hooks`/`react-refresh`.

### Patch Changes

- 36527c2: Fiabilisation du cycle de vie (refs, publication, doc) — aucun changement d'API.
  - **Reusables & templates** : toutes les refs internes `@v1` → `@v3`. Les tags
    majeurs `v1`/`v2` sont gelés (publish.yml n'avance que le major courant), donc
    `firebase-deploy@v1`/`supabase-migrate@v1` servaient du code pré-3.0.0. Nouveau
    garde-fou `test/workflow-refs.test.mjs` : échec CI si une ref interne ne suit
    plus le tag majeur de `package.json`.
  - **publish.yml** : crée désormais une **GitHub Release** par tag (notes = section
    correspondante du `CHANGELOG.md`).
  - **pwa-deploy.yml** : secret `FIREBASE_SERVICE_ACCOUNT_KEY` passé via `env:` (plus
    d'interpolation inline dans `run:`) ; actions Pages `upload-pages-artifact@v5` /
    `deploy-pages@v5`.
  - **renovate.json** : configuration autonome — l'ancien préset partagé
    `github>mister-guiiug/.github//renovate/default.json` pointe sur un dépôt
    inexistant (Renovate était inopérant).
  - **tsconfig-strict-plus** : retrait de `noUncheckedIndexedAccess` redondant (déjà
    porté par la base depuis 3.0.0).
  - **README** : refs `@v3`, flux de release changesets, table des 14 consommateurs,
    exports 3.4.0 documentés (`vite-csp`, `react/i18n`, `tsconfig-strict-plus`,
    `react/observability`, `react/update-prompt-banner`), checklist d'adoption, badges.
  - **templates/.npmrc** : ligne `_authToken=${NODE_AUTH_TOKEN}` (aligne le template
    sur les 14 apps consommatrices).

## 3.4.0

### Minor Changes

- Deux nouveaux exports partagés pour l'alignement famille.
  - `./vite-csp` — `cspPlugin(options)` : plugin Vite qui injecte la
    Content-Security-Policy avec `script-src` par hash SHA-256 des scripts inline
    (plus de `'unsafe-inline'` en production), extrait du motif éprouvé de
    mister-doc. `connect-src`/`img-src`/`style-src`/directives arbitraires
    configurables par app ; normalisation CRLF→LF (hash cohérent sur un build
    Windows) ; remplace un `<meta>` CSP statique existant s'il y en a un. À placer
    après `pwaSeoPlugin`/analytics pour hasher aussi les scripts injectés au build.
  - `./react/i18n` — `createI18n({ messages, locales, fallbackLocale, storageKey })` :
    i18n minimal typé (clés dot-notation dérivées du dictionnaire de messages),
    zéro dépendance runtime, avec `I18nProvider` + `useI18n` (détection de langue,
    persistance localStorage, `document.documentElement.lang`, interpolation
    `{param}`, repli sur la locale de secours). Logique pure exposée via
    `createTranslator` (testable sans React).

## 3.3.1

### Patch Changes

- 5e19130: `react/observability` : `initSentry` ne casse plus le build des apps SANS
  `@sentry/react`. Sous Vite 8 / Rolldown, l'import dynamique littéral de la peer
  optionnelle était résolu AU BUILD → « Rolldown failed to resolve import
  "@sentry/react" » pour tout consommateur du module d'observabilité n'ayant pas
  installé Sentry (découvert sur mister-molkky). L'import de repli devient non
  analysable (spécificateur non littéral + `@vite-ignore`), et une nouvelle option
  `loader: () => import('@sentry/react')` permet aux apps équipées de Sentry de
  fournir un import bundlé normalement.

## 3.3.0

### Minor Changes

- c65173d: `apps-catalog` : ajout de **Mister Doc** (beta) — synchronisation du planning de
  gardes des médecins d'un hôpital (vue mensuelle des créneaux, compteurs week-end
  et heures par médecin). `FamilyApps` l'affiche automatiquement dans la grille des
  apps sœurs. Icône par défaut (`favicon.svg` racine) et URL Pages standard, sans
  surcharge.

## 3.2.1

### Patch Changes

- 3534365: fix(family-apps) : corrige les URLs d'icônes du catalogue (404 sur les vignettes « Nos autres applications »)

  Le défaut `${appUrl}icon-192.png` ne correspondait qu'à 2 apps sur 12 — les
  autres servent leur icône sous un autre nom (`pwa-192.png`, `icons/icon-192.png`,
  `logo.svg`, `icon.svg`, `logo.png`) ou seulement `favicon.svg`. Résultat :
  des `GET … 404` (ex. `miss-carbook/icon-192.png`) et des vignettes en repli
  initiale.
  - Défaut d'icône → `favicon.svg` (racine, présent pour la majorité, SVG net).
  - Nouvelle surcharge `icon: 'chemin/relatif'` jointe à `appUrl` pour les apps
    au nommage différent (genius/uwh `icons/icon-192.png`, contraction `icon.svg`,
    footcoach `logo.svg`, molkky `logo.png`).
  - **mister-cim10** : suppression de la surcharge de casse `mister-CIM10`
    (le site Pages est servi en **minuscules** `mister-cim10` ; l'ancienne URL
    donnait un 404 sur le lien ET l'icône).

  Les 12 URLs d'icônes sont vérifiées 200 en production. Aucune API publique
  changée (le composant `FamilyApps` gère déjà le repli si une icône échoue).

## 3.2.0

### Minor Changes

- `apps-catalog` : ajout de **Miss Supaboss** (alpha) — pilotage multi-comptes
  Supabase Free (pause/restore, quotas Free Plan, préparation de démo guidée).
  `FamilyApps` l'affiche automatiquement dans la grille des apps sœurs.

## 3.1.0

### Minor Changes

- Platform layer partagé (anti écran-blanc, observabilité, résilience réseau) + variante TS strict-plus.

  **Nouveaux exports `/react`** (JS + `.d.ts`, sans build) :
  - `ErrorBoundary` — anti écran-blanc, `fallback` render-prop, `onError` (reporting), `onReset`, `onDownloadBackup` (sauvegarde locale).
  - `useOnline`, `retryableQuery` (`/react/net`, backoff exponentiel), `useOfflineMutationQueue` (file persistante rejouée au retour online), `SyncStatusBadge`.
  - `EmptyState` (état vide + CTA), `ErrorBanner` (erreur récupérable + Réessayer).
  - `@mister-guiiug/dev-wpa-config/react/observability` — `installErrorReporter` (ring-buffer localStorage + `setForwarder`), `recordError`, `initSentry({ dsn })` no-op si pas de dsn (lazy `@sentry/react`).
  - `@mister-guiiug/dev-wpa-config/react/update-prompt-banner` — `UpdatePromptBanner` prêt à l'emploi (hors barrel, couplé vite-plugin-pwa).

  **Nouveau `@mister-guiiug/dev-wpa-config/tsconfig-strict-plus`** (opt-in) : `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`, `noImplicitOverride`, `exactOptionalPropertyTypes`.

  Tests : `test/platform.test.mjs` (helpers purs + smoke-render des composants).

## 3.0.0

Release majeure : durcissement TypeScript (breaking côté consumer), sécurité CI,
corrections de hooks/plugins et nouvelles capacités. Regroupée par lots.

### ⚠️ Breaking (lot C — durcissement TypeScript)

- `tsconfig-app` / `tsconfig-node` : ajout de **`verbatimModuleSyntax: true`** et
  **`noUncheckedIndexedAccess: true`**. Plus sûr (force `import type`, rend les
  accès indexés `T | undefined`) mais **fait apparaître de nouvelles erreurs**
  dans les apps au bump.
  - `verbatimModuleSyntax` : préfixer en `import type` les imports de types.
    mister-puzzle le déclarait déjà localement → l'override projet peut être
    retiré.
  - `noUncheckedIndexedAccess` : garder/valider les accès `arr[i]` / `record[k]`.
    Migration progressive possible en remettant `"noUncheckedIndexedAccess": false`
    dans le `tsconfig.app.json` du projet le temps d'adapter.
- `engines.node` : **`>=20` → `>=22`** (aligné sur `.nvmrc` et la CI ; le paquet
  n'était jamais testé sous Node 20).
- `eslint-base` : `languageOptions.globals` inclut désormais **`globals.node`** en
  plus de `globals.browser` (la base sert aussi aux scripts Node). Additif —
  supprime des faux positifs `process`/`Buffer`.

### Added (lot B — capacités)

- **`useMediaQuery` / `useReducedMotion` / `usePrefersDark`** (export `/react`) —
  brique partagée (SSR-safe) ; `rive` la réutilise (dédup).
- **Playwright `preview`** : `definePwaPlaywrightConfig({ preview: true })` teste
  un build de prod (`build` + `preview`) au lieu du dev server → service worker,
  minification et cache réels (le comportement PWA qu'on veut valider).
- **`vitest-setup` enrichi** : stubs `ResizeObserver`, `IntersectionObserver`,
  `scrollTo`, `crypto.randomUUID` (installés seulement si absents).
- **`vitest-base` `DEFAULT_SETUP_FILE`** exporté : composer `setupFiles` sans
  écraser celui de la base.
- **`useLocalStorage` sync intra-onglet** : plusieurs instances de la même clé
  dans le même onglet restent synchronisées (le `storage` event ne notifie que
  les autres onglets) ; `initialValue` figé en ref (un défaut inline ne réabonne
  plus les effets).
- **Anti-désync lockfile** : `templates/.npmrc` documenté + job CI
  `verify-lockfile` (reusable `pwa-ci.yml`, input `verify-lockfile`, défaut true)
  qui détecte en PR un `package-lock.json` désynchronisé (ex. bindings natifs
  optionnels Vite 8 / Rolldown / oxc omis hors Linux) avec un message clair.

### Fixed (lot A — corrections)

- `vite-pwa-base` : `closeBundle` n'écrit `sitemap.xml`/`robots.txt`/`llms.txt`
  qu'en **mode build**, **crée le dossier de sortie** (`mkdirSync` — évite ENOENT)
  et respecte un **`build.outDir` personnalisé** (lu via `configResolved`).
- `playwright-base` : `snapshotPathTemplate` inclut **`{projectName}`** — sans lui,
  les 5 navigateurs écrasaient le même snapshot (diffs visuels faux).
- `react/use-theme` : la valeur stockée est **validée** (`light|dark|system`) —
  une valeur corrompue ne se propage plus dans `colorScheme`/`data-theme`.
- `react/use-install-prompt` : garde SSR sur l'effet, `promptInstall` ne propage
  plus de rejet non géré (respecte `Promise<… | null>`), et suit le passage en
  mode standalone (`display-mode`) en plus de `appinstalled`.
- `react/rive` : résolution de l'export lazy en **`mod.Rive ?? mod.default`**
  (`Rive` est l'export nommé du paquet).
- `react/pwa-install-prompt` : `role="dialog"` → **`role="region"`** (bannière
  passive non modale — ne promet plus à tort un piège de focus).
- `eslint-react` **étend `eslint-base`** au lieu de dupliquer ignores /
  `no-unused-vars` / override e2e (plus de risque de dérive).

### Security (lot A — CI/CD)

- Reusables `pwa-ci` / `pwa-deploy` / `pwa-lighthouse` : l'input `build-env`
  (et `pre-build-script`) est passé via `env:` (plus jamais interpolé dans le
  corps du script) — supprime un vecteur d'**injection shell** ; `build-env` est
  validé ligne par ligne (`KEY=VALUE`).
- **`persist-credentials: false`** sur tous les `checkout` sauf le push de tag de
  `publish.yml` (le token n'est plus persisté sur disque pendant les builds).
- Actions tierces **épinglées au SHA** : `treosh/lighthouse-ci-action` (v12),
  `supabase/setup-cli` (v1.7.1) — Renovate met à jour les pins.
- Action `firebase-deploy` : **service account** (`service-account-key`) en plus
  du `token` (déprécié par Google), et **firebase-tools épinglé** via `npx`
  (plus d'install globale non reproductible). `project-id`/inputs passés via env:.
- `prettier` épinglé côté devDependency + formatage normalisé (reproductibilité).

## 2.2.0

### Minor Changes

- Catalogue famille + composant `FamilyApps` (cross-promotion entre apps).
  - Nouveau sous-export `@mister-guiiug/dev-wpa-config/apps-catalog` (données pures,
    sans React) : `FAMILY_APPS` (id, nom, description, `repoUrl`, `appUrl`,
    `iconUrl`, **`maturity`** obligatoire parmi `alpha | beta | stable`), helpers
    `otherApps`, `repoUrl`, `pagesUrl`, et constantes `GITHUB_OWNER` / `SPONSOR_URL`.
    Source unique de la liste des apps de la famille.
  - Nouveau composant `FamilyApps` (export `/react`, non stylé, attributs
    `[data-dwc="…"]`) : met en avant le code source (GitHub), le sponsor (Buy Me a
    Coffee) et la grille des autres applications de la famille avec leur badge de
    maturité (l'app courante est exclue). Props `currentAppId`, `apps`, `repoUrl`,
    `sponsorUrl`, `showSource`, `showSponsor`, `labels` (i18n), `className`.
  - Refactor interne : icônes SVG (GitHub, café, lien externe) extraites dans
    `react/icons.js`, réutilisées par `AppFooter` et `FamilyApps` (rendu d'`AppFooter`
    inchangé).

## 2.1.2

### Patch Changes

- `vitest-setup` : polyfill `localStorage`/`sessionStorage` en mémoire installé
  seulement si l'environnement n'expose pas de Storage fonctionnel. Sous Vitest 4
  - jsdom, `localStorage` peut exister sans `getItem`/`setItem` opérationnels, ce
    qui casse les tests de persistance (`localStorage.getItem is not a function`).
    No-op quand jsdom fournit déjà un Storage correct. Corrige les suites de
    persistance des apps (ex. miss-uwh syncQueue/sync, miss-carbook assistantStorage).

## 2.1.1

### Patch Changes

- `vitest-setup` : ajout d'un `vitest-setup.d.ts` qui réexporte l'augmentation de
  types jest-dom (`declare module 'vitest'`). Sans lui, les apps qui importent
  `@mister-guiiug/dev-wpa-config/vitest-setup` depuis `src/test/setup.ts` perdaient
  les matchers typés (`toBeInTheDocument`, `toHaveTextContent`, …) au `tsc` (le
  `.js` sans types n'était pas suivi). Requiert `@testing-library/jest-dom` côté
  consommateur (déjà peer optionnelle).

## 2.1.0

### Minor Changes

- Helpers React partagés, durcissement des configs et outillage sécurité/SEO/Rive.

  **Nouveau sous-export `@mister-guiiug/dev-wpa-config/react`** (hooks + composants
  PWA, sans étape de build) :
  - `useLocalStorage` — état persistant typé, sync inter-onglets, tolérant au mode privé.
  - `useInstallPrompt` — capture `beforeinstallprompt`, détection standalone.
  - `useTheme` — thème `light|dark|system`, persistant, suit le système.
  - `PwaInstallPrompt` — bandeau d'installation A2HS (non stylé, cibler `[data-dwc]`).
  - `AppFooter` — lien code source (GitHub SVG inline) + sponsor (café), liens externes sécurisés.
  - `useUpdatePrompt` (sous-chemin dédié `…/react/use-update-prompt`, couplé vite-plugin-pwa) — MAJ du service worker, variante snooze.
  - `RiveAnimation` (sous-chemin `…/react/rive`) — wrapper Rive **lazy**, a11y et `prefers-reduced-motion`. Peer optionnelle `@rive-app/react-canvas`.

  **Setup Vitest partagé** `@mister-guiiug/dev-wpa-config/vitest-setup` — jest-dom +
  stub `matchMedia` + mocks `virtual:pwa-register` (à importer depuis `src/test/setup.ts`).

  **Durcissement des configs** (impacte toutes les apps, sans changement applicatif) :
  - `tsconfig-node` aligné sur `tsconfig-app` (`noUnusedLocals`, `noUnusedParameters`,
    `noFallthroughCasesInSwitch`, `moduleDetection: force`, `allowImportingTsExtensions`,
    `isolatedModules`) — mister-puzzle n'a plus besoin de les redéclarer.
  - `vitest-base` : reporters de couverture `lcov` + `json-summary` (upload Codecov en CI) ;
    nouvel export `recommendedThresholds`.
  - `lint-staged` : type-check pré-commit `tsc -b --noEmit`.

  **SEO — `pwaSeoPlugin()` étendu en sur-ensemble** (remplace les plugins maison
  de mister-puzzle `vite-plugin-seo.ts` et miss-carbook `htmlTrackingPlugin()`) :
  nouvelles options `robots`, `basePath`, `logoPath`/`iconQuery` (→ `__SEO_LOGO_URL__`
  / `__PWA_ICON_QS__`), `llms` (génère `llms.txt`), `gtmContainerId`/`gaMeasurementId`
  (IDs explicites, fallback env), `extraReplacements`. `resolveSeoPublicUrls` accepte
  désormais un objet `{ basePath, logoPath, iconQuery }` (rétro-compatible string).

  **Accessibilité — `@mister-guiiug/dev-wpa-config/playwright-a11y`** : helpers
  `analyzeA11y` / `expectNoA11yViolations` / `formatViolations` (axe-core via
  `AxeBuilder` injecté, peer optionnelle `@axe-core/playwright`) +
  `templates/e2e/a11y.spec.ts`.

  **Sécurité** :
  - `pwa-ci.yml` : inputs `run-npm-audit` (opt-in) + `npm-audit-level`.
  - `templates/index.html` : template avec CSP de référence (offline-first +
    variantes Supabase/Firebase/GA4), script anti-FOUC aligné `useTheme`, et
    placeholders SEO/analytics de `pwaSeoPlugin()`.

  Nouvelle peer-dependency **optionnelle** : `@axe-core/playwright`.

  Nouvelles peer-dependencies **optionnelles** : `react`, `@testing-library/jest-dom`,
  `@rive-app/react-canvas`.

## 2.0.0

### Major Changes

- Passe les peer-dependencies de la toolchain sur les nouvelles majeures (breaking) :
  - `vite` ajouté en peer optionnel `^8.0.0`
  - `vitest` et `@vitest/browser` → `^4.0.0` (fin du support Vitest 3)
  - `typescript` → `~6.0.3`
  - `zod` → `^4.0.0` (fin du support Zod 3)

  Les bases Vitest/Vite n'utilisent aucune option supprimée par ces majeures ; les `vite.config.ts`
  existants (forme fonction de `manualChunks`, `build.rollupOptions`) restent fonctionnels sous
  Rolldown. Voir la section migration du README pour les détails Vite 8 / Vitest 4 / Zod 4.

Historique des versions de `@mister-guiiug/dev-wpa-config`.

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
versionnement [SemVer](https://semver.org/lang/fr/).

## [Unreleased]

## [1.6.0] - 2026-06-04

### Added

- **Anti-pause Supabase Free** :
  - Reusable `pwa-supabase-keepalive.yml` — `SELECT` REST (anon key) sur une table
    `keep_alive` tous les ~3 j → empêche la pause des projets Free (inactivité 7 j).
  - Template SQL `templates/supabase/keep-alive.sql` (table + policy anon).
  - Template caller `templates/github-workflows/supabase-keepalive.yml`
    (cron planifié, `secrets: inherit`).
  - Section README dédiée (mise en place par projet).

## [1.5.0] - 2026-06-03

### Added

- **Workflow `cleanup-runs`** : nettoyage manuel (`workflow_dispatch`) de
  l'historique GitHub Actions — ne conserve que les **N runs les plus récents
  par workflow** (défaut 3), option `dry-run`. Disponible en
  [template](./templates/github-workflows/cleanup-runs.yml) **et** actif dans ce
  dépôt (dogfood).
- **`pwa-ci.yml`** : input **`build-env`** (variables `KEY=VALUE` injectées avant
  build/test, pour les apps dont le build exige des `VITE_*` — Firebase/Supabase)
  et input **`server-dir`** (install + `tsc --noEmit` d'un backend annexe). Permet
  enfin à `mister-puzzle` & co. d'utiliser la CI réutilisable au lieu d'une CI
  custom.
- **`pwa-lighthouse.yml`** : input **`build-env`** (idem) → Lighthouse activable
  sur les apps à secrets.
- **`pwa-deploy.yml`** : input **`build-env`** + **déploiement Firebase optionnel**
  (`firebase-project`, `firebase-only`, secret `FIREBASE_SERVICE_ACCOUNT_KEY`)
  avec auth correcte — évite à chaque app Firebase de réécrire (et mal
  authentifier) son job de déploiement.
- **Auto-tests du paquet** : scripts `test` (node:test — exports/files/parité
  `.d.ts`↔`.js`/chargement), `format:check`/`format` (dogfood `prettier-base`),
  `validate` ; champ `engines.node >= 20` ; jobs `format:check` + `test` ajoutés
  à `ci.yml`.
- **Changesets** câblé (`.changeset/config.json` + scripts `changeset` /
  `version-packages`) pour automatiser bump + CHANGELOG.

### Changed

- **`publish.yml`** fait désormais **avancer automatiquement le tag majeur mobile
  `v1`** vers chaque release stable. Corrige le fait que `v1` était figé sur la
  v1.3.2 : tous les consommateurs en `...@v1` recevaient des workflows périmés.
- **`scripts/migrate-consumers.mjs`** réécrit en **codemod générique** :
  auto-découverte des consommateurs (plus de liste codée en dur), bump vers une
  version cible **et alignement des peers déclarés** (lucide-react, vitest…),
  modes `--write` / `--install`.
- Dépôt **formaté avec sa propre config Prettier** (dogfood).

### Docs

- `npm-publish.yml` : périmètre clarifié (paquets publiables uniquement, pas les
  apps).

## [1.4.0] - 2026-06-02

### Added

- **`lucide-react`** comme **bibliothèque d'icônes standard** de la famille
  React : ajout en `peerDependencies` (optionnelle) + règle documentée dans le
  README (« Icônes — `lucide-react` »). Iconographie fonctionnelle (nav, boutons,
  tendances) en SVG tree-shakés ; emoji réservé au contenu utilisateur et aux
  illustrations mascotte. Premier consommateur : `miss-genius`.
- **Règle « Liens app — code source + sponsor »** : chaque app expose un lien
  vers son **code source** (GitHub) et un lien **sponsor** (Buy Me a Coffee,
  handle famille `mister.guiiug`). Documentée dans le README (pattern
  `src/links.ts` + footer, `target="_blank" rel="noopener noreferrer"`, marque
  GitHub en SVG inline car lucide 1.x n'a plus d'icônes de marque). Template
  `templates/FUNDING.yml` ajouté pour le bouton « Sponsor » du dépôt. Premier
  consommateur : `miss-genius`.

### Changed

- **Template `.lighthouserc.json`** : passage à des assertions **catégorielles
  uniquement** (perf/a11y/bp/seo) au lieu du preset `lighthouse:recommended`.
  Ce dernier assertait chaque audit individuel (dont des insights binaires et
  flaky comme `forced-reflow-insight`), provoquant des faux négatifs en CI.
  Seuls les scores de catégories restent des gates. (Templates non publiés npm —
  pas de bump de version ; à recopier côté consommateurs.)

## [1.3.2] - 2026-05-31

### Changed

- **ESLint `no-unused-vars`** (base + react) : ajout de
  `argsIgnorePattern` / `varsIgnorePattern` / `caughtErrorsIgnorePattern: '^_'`.
  Le préfixe `_` marque un binding intentionnellement inutilisé (convention
  standard, alignée sur TypeScript `noUnusedLocals`/`noUnusedParameters`).
  Évite les divergences eslint↔tsc rencontrées dans les consommateurs
  (ex. `_id` dans mister-footcoach, `_tokenId` dans miss-ticket-pwa).

## [1.3.1] - 2026-05-30

### Fixed

- **peerDep `sharp`** élargie de `^0.33.0` à `>=0.33.0`. La plage `^0.33.0`
  refusait `sharp@0.34.x` (présent côté consommateurs, ex. miss-badminton) et
  provoquait un `ERESOLVE` à l'install, alors que `sharp` n'est qu'un peer
  optionnel utilisé par le bin `pwa-icons` (API resize/png/composite stable).

## [1.3.0] - 2026-05-30

Cette version remonte dans le paquet des patterns qui étaient dupliqués (ou
contournés) dans les consommateurs, après audit de la famille `miss-*` / `mister-*`.

### Added

- **Factory Playwright** (`playwright-base`) : `definePwaPlaywrightConfig({ devices })`
  - helpers `pwaProjects(devices)` / `pwaReporters()`. Centralise la matrice 5
    navigateurs, les reporters multi-format, le `snapshotPathTemplate`, `reducedMotion`
    et le `webServer` que les 7 projets réécrivaient à l'identique (~50 lignes chacun).
    `basePlaywrightOptions` reste exporté (rétro-compat).
- **Bin `pwa-icons`** : générateur d'icônes PWA partagé (`scripts/generate-pwa-icons.mjs`),
  remplace les `generate-*-icons.{mjs,ts}` dupliqués. Options `--source`, `--out`,
  `--sizes`, `--maskable`, `--bg`, `--prefix`. `sharp` ajouté en peerDep optionnelle.
- **Export `vite-pwa-base`** : `pwaSeoPlugin()` (injection GTM/GA4 + sitemap.xml/robots.txt)
  et helpers `parseGtmContainerId` / `parseGaMeasurementId` / `buildAnalyticsHtmlFragments` /
  `resolveSeoPublicUrls`. Généralise `puzzle/vite-plugin-seo.ts` et `carbook` htmlTrackingPlugin.
- **Preset coverage Vitest** : `coveragePreset` (provider v8 + reporters + exclude) dans
  `vitest-base`. Thresholds laissés au projet.
- **Reusable workflow `pwa-lighthouse.yml`** + template `templates/.lighthouserc.json` :
  Lighthouse CI (build base-path `/` puis LHCI). Remplace les workflows inline dupliqués
  (badminton, molkky).
- **Composite actions** pour les déploiements custom récurrents :
  `.github/actions/supabase-migrate` (link + db push) et `.github/actions/firebase-deploy`
  (deploy rules/indexes).
- **Override ESLint `e2e/**`** intégré dans `eslint-base`et`eslint-react`
  (`no-explicit-any`+`no-unused-vars` off sur les specs) — était dupliqué dans
  badminton / contraction / molkky.
- **Tailwind preset** enrichi : typographie/spacing fluides (`--text-fluid-*`,
  `--spacing-fluid-*`) + utilitaires `*-safe` / `*-safe-3` (safe-areas) + `touch-target`,
  pour rendre `tailwind-preset.css` réellement adoptable (0 adoption jusqu'ici).
- **`@commitlint/cli`** ajouté en peerDep optionnelle.

### Changed

- **CI du paquet** : nouveau job `consumer-resolution` qui fait `npm pack` + installe
  le tarball dans un projet jetable et vérifie que **chaque subpath résout via `exports`**
  (`tsconfig extends` + imports JS + assets CSS/JSON). Comble le trou qui avait laissé
  passer la résolution intermittente de `./tsconfig-app-react` en CI (molkky avait dû
  ré-inliner ses tsconfig/vitest). Le job `validate` ne testait que le parsing in-repo.
- **Actions GitHub** bumpées `checkout`/`setup-node` `@v4` → `@v5` (runtime Node 24)
  dans tous les workflows et la composite action. Supprime la nécessité du workaround
  `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` côté consommateurs (badminton, molkky).

### Migration guide

- **Playwright** : remplacer le bloc `{ ...basePlaywrightOptions, ... }` réécrit par
  `export default defineConfig(definePwaPlaywrightConfig({ devices }))`.
- **Icônes** : remplacer le script local par `"icons": "pwa-icons --source <svg> --maskable"`
  (installer `sharp` en devDep si absent).
- **Node 24** : retirer `env: { FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: 'true' }` des `ci.yml`
  une fois le tag `v1` republié.
- **molkky** : une fois ce paquet publié et le job `consumer-resolution` vert, re-basculer
  `tsconfig.app.json` / `tsconfig.node.json` / `vitest.config.ts` sur les `extends`/imports
  partagés et supprimer le contenu inliné.

## [1.2.0] - 2026-05-07

### Added

- **Vitest Browser Mode** : nouvel export `@mister-guiiug/dev-wpa-config/vitest-browser-base` (`baseBrowserTestOptions`). Tests dans un vrai navigateur via Playwright provider. Convention de nommage `*.browser.test.{ts,tsx}` pour cohabiter avec les tests jsdom (`*.test.{ts,tsx}`). Opt-in : nécessite `@vitest/browser` + `playwright` côté consumer.
- **peerDependencies étendues** : `zod ^3 || ^4` (les deux supportés), `@vitest/browser ^3.2.4`, `playwright ^1.49.0` (optionnels).

### Changed

- **React Compiler rules** dans `eslint-react.js` : passage de `'off'` à `'warn'`. Les 6 règles (`set-state-in-effect`, `purity`, `immutability`, `preserve-manual-memoization`, `refs`, `static-components`) sont désormais visibles en lint mais ne bloquent pas la CI. Mode strict opt-in via override local en `'error'` (exemple dans le commentaire d'en-tête).

### Migration guide

- **React Compiler** : aucune action requise — les règles passent en `warn`. Pour adopter le compiler côté Vite, ajouter `babel-plugin-react-compiler` au `vite.config.ts` puis basculer les règles ESLint en `error` localement.
- **Zod 3 → 4** : breaking changes côté API (`.parse` strict par défaut, `.errors[]` → `.issues[]`, etc.). Procédure recommandée :
  1. `npm install zod@^4`
  2. `npx zod-codemod` (si publié) ou recherche manuelle de `.errors`, `.parse({})`, `.format()`.
  3. Lancer `npm run type-check && npm run test`.
  4. Voir le [migration guide officiel](https://zod.dev/v4/migration).
- **Vitest Browser Mode** : opt-in. Pour activer sur un projet :
  ```bash
  npm install -D @vitest/browser playwright
  npx playwright install chromium
  ```
  Puis créer `vitest.config.ts` avec `baseBrowserTestOptions` ou un fichier dédié `vitest.browser.config.ts` pour cohabiter avec jsdom.

### Documentation

- README : ajout d'un avertissement explicite sur l'obligation de déclarer les `permissions:` au niveau caller des reusable workflows (intersection only — le called ne peut pas élever celles du caller). Sans ça, les jobs deploy/publish échouent en `startup_failure`. Tous les exemples README incluent désormais le bloc `permissions:` requis.
- README : section "Migration guide" pour Zod 3→4, React Compiler opt-in strict, Vitest Browser Mode.

## [1.1.0] - 2026-05-07

### Added

- **Reusable workflows** GitHub Actions :
  - `.github/workflows/pwa-ci.yml` — CI standard (format · lint · type · test · build, + E2E optionnel)
  - `.github/workflows/pwa-deploy.yml` — déploiement GitHub Pages
  - `.github/workflows/npm-publish.yml` — publication npm avec provenance
- **Composite action** `.github/actions/setup-pwa/action.yml` — checkout + Node 22 + scope `@mister-guiiug` + `npm ci`
- **Configs partagées** :
  - `commitlint-base.js` (`@mister-guiiug/dev-wpa-config/commitlint`)
  - `lint-staged-base.js` (`@mister-guiiug/dev-wpa-config/lint-staged`)
  - `playwright-base.js` + `.d.ts` (`basePlaywrightOptions`)
  - `tailwind-preset.js` + `tailwind-preset.css` (design tokens famille)
- **Templates** :
  - `templates/husky/{pre-commit,commit-msg}` + README
  - `templates/changesets/config.json` + README
  - `templates/.editorconfig` + `templates/.nvmrc`
- **Script** `scripts/apply-rulesets.mjs` — applique le ruleset "main protection" via `gh api` sur tous les repos
- **OIDC + provenance** activés dans `publish.yml` (`id-token: write`, `npm publish --provenance`)

### Changed

- `package.json` : exports + files étendus, peerDeps optionnelles ajoutées (commitlint, playwright, tailwindcss).

## [1.0.1] - 2026-05-07

### Fixed

- Le scope npm est désormais `@mister-guiiug` (avec tiret) pour correspondre au compte GitHub. La v1.0.0 ne pouvait pas être publiée sur GitHub Packages à cause d'un mismatch de scope.

## [1.0.0] - 2026-05-07

### Initial

- ESLint base + React (flat config) avec ECMA 2025
- Prettier (singleQuote, tabWidth 2, printWidth 80, trailingComma 'es5', arrowParens 'avoid')
- tsconfig-app + tsconfig-app-react + tsconfig-node (cible ES2025 strict)
- Vitest base (`baseTestOptions` : jsdom + globals + setupFiles + passWithNoTests)
- Templates VSCode (extensions, settings, tasks, launch)
- Templates GitHub Actions (ci, deploy)

[Unreleased]: https://github.com/mister-guiiug/dev-wpa-config/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/mister-guiiug/dev-wpa-config/releases/tag/v1.2.0
[1.1.0]: https://github.com/mister-guiiug/dev-wpa-config/releases/tag/v1.1.0
[1.0.1]: https://github.com/mister-guiiug/dev-wpa-config/releases/tag/v1.0.1
[1.0.0]: https://github.com/mister-guiiug/dev-wpa-config/releases/tag/v1.0.0
