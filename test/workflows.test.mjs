/**
 * Les workflows RÉUTILISABLES : ce qu'un appelant est en droit d'attendre.
 *
 * Sans parseur YAML dans les dépendances, on lit le texte — et c'est suffisant
 * pour les trois promesses qui ont coûté cher :
 *
 *   1. un `pwa-*.yml` (et `cleanup-runs.yml`) DOIT déclarer `workflow_call`,
 *      sinon chaque app le recopie entier (douze copies de cleanup-runs) ;
 *   2. les actions du dépôt s'y référencent par le tag majeur MOBILE, jamais
 *      par `./` — un chemin relatif désigne le checkout de l'APPELANT, où
 *      l'action n'est pas. Le majeur se LIT dans `package.json` : écrit en dur,
 *      ce test tombait au premier majeur suivant, et faisait passer pour une
 *      régression ce qui n'était que sa propre péremption ;
 *   3. aucun `secrets: inherit` : le workflow déclare ce qu'il consomme.
 *
 * Et la promesse du 02/09/2026 : `pwa-deploy.yml` écrit `404.html`.
 *
 * S'y ajoute, le 04/09/2026, ce que le GABARIT doit porter. La règle secrets /
 * variables était au README depuis deux jours et appliquée nulle part : le
 * fichier qu'on copie disait l'inverse. Les tests de fin de ce module figent
 * l'artefact, pas la phrase.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = new URL('../.github/workflows/', import.meta.url);

/** Le tag majeur mobile courant, LU et non figé — cf. `workflow-refs.test.mjs`. */
const MAJEUR = `v${JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version.split('.')[0]}`;
const read = name => readFileSync(new URL(name, dir), 'utf8');

const GABARIT = readFileSync(
  new URL('../templates/github-workflows/deploy.yml', import.meta.url),
  'utf8'
);

const REUTILISABLES = readdirSync(dir).filter(
  name => name.startsWith('pwa-') || name === 'cleanup-runs.yml'
);

test('chaque workflow réutilisable déclare workflow_call', () => {
  assert.ok(REUTILISABLES.length >= 6, `trouvés : ${REUTILISABLES.join(', ')}`);
  for (const name of REUTILISABLES) {
    assert.match(
      read(name),
      /^\s+workflow_call:/m,
      `${name} n'est pas appelable`
    );
  }
});

test(`les actions du dépôt sont référencées par @${MAJEUR}, jamais par un chemin relatif`, () => {
  for (const name of REUTILISABLES) {
    const source = read(name);
    assert.doesNotMatch(
      source,
      /uses:\s*\.\/\.github\/actions/,
      `${name} : un chemin relatif vise le checkout de l'appelant`
    );
    for (const match of source.matchAll(
      /uses:\s*mister-guiiug\/dev-pwa-config\/\.github\/actions\/[\w-]+@(\S+)/g
    )) {
      assert.equal(match[1], MAJEUR, `${name} : ${match[0]}`);
    }
  }
});

test('aucun réutilisable ne demande secrets: inherit', () => {
  for (const name of REUTILISABLES) {
    // Ancré en début de ligne : c'est la DIRECTIVE YAML qui est interdite, pas
    // le fait de la nommer. Sans l'ancre, le workflow ne pouvait pas expliquer
    // en commentaire pourquoi il ne l'emploie pas — un test qui interdit
    // d'écrire la règle interdit surtout de la transmettre.
    assert.doesNotMatch(read(name), /^\s*secrets:\s*inherit/m, name);
  }
});

test('le déploiement Pages écrit le repli SPA 404.html', () => {
  const deploy = read('pwa-deploy.yml');
  assert.match(deploy, /404\.html/);
  // Après le build, avant l'envoi de l'artefact : sinon il n'est pas publié.
  assert.ok(
    deploy.indexOf('404.html') > deploy.indexOf('npm run build') &&
      deploy.indexOf('404.html') < deploy.indexOf('upload-pages-artifact')
  );
});

test('le déploiement refuse une variable requise vide, AVANT de construire', () => {
  const deploy = read('pwa-deploy.yml');
  assert.match(deploy, /^\s+required-env:/m, 'entrée required-env absente');

  // L'ordre fait tout : le garde doit tomber avant le pre-build (migrations !)
  // et avant le build. Placé après, il constaterait le dégât au lieu de
  // l'empêcher.
  const garde = deploy.indexOf('Vérifier les variables requises');
  assert.ok(garde > 0, 'étape de vérification absente');
  assert.ok(
    garde > deploy.indexOf('Inject build env'),
    'garde avant build-env'
  );
  assert.ok(
    garde < deploy.indexOf('name: Pre-build'),
    'garde après le pre-build'
  );
  assert.ok(garde < deploy.indexOf('npm run build'), 'garde après le build');

  // Le nom part dans une expansion indirecte : il doit être filtré.
  assert.match(deploy, /\*\[!A-Za-z0-9_\]\*/, 'nom de variable non filtré');
});

test('le gabarit range les VITE_* en vars, et nomme ses secrets', () => {
  // Ce que le gabarit disait avant le 04/09 : « Ajouter ici les VITE_*
  // spécifiques au projet via ${{ secrets.* }} ». Trois dépôts l'ont appliqué.
  assert.doesNotMatch(
    GABARIT,
    /secrets\.VITE_/,
    'une VITE_* lue dans secrets : Vite la copie dans le bundle'
  );
  assert.doesNotMatch(
    GABARIT,
    /^\s*secrets:\s*inherit/m,
    'le gabarit doit nommer les secrets, pas hériter du trousseau'
  );
  assert.match(GABARIT, /vars\.VITE_/, 'aucune VITE_* lue dans vars');
  assert.match(
    GABARIT,
    /required-env:/,
    'aucun garde sur les variables requises'
  );

  // Et il doit appeler le réutilisable : les quatre dépôts qui nommaient
  // correctement leurs secrets étaient exactement les quatre qui s'en étaient
  // écartés, chacun avec sa copie du job à maintenir.
  // Comparaison LITTÉRALE et non par expression régulière : construire une
  // regex dans un littéral de gabarit y fait fondre les `\s` et les `\.`, et
  // le motif obtenu ne veut plus rien dire — mesuré ici même.
  assert.ok(
    GABARIT.includes(
      `uses: mister-guiiug/dev-pwa-config/.github/workflows/pwa-deploy.yml@${MAJEUR}`
    ),
    `le gabarit n'appelle pas pwa-deploy.yml@${MAJEUR}`
  );
});

test('le gabarit ne redouble pas la concurrence du réutilisable', () => {
  // Le 05/09/2026, le premier dépôt à copier le gabarit a vu son Deploy
  // refusé avant le premier job — « workflow file issue », sans message.
  // Seule différence avec les apps qui déploient : un `concurrency` de haut
  // niveau dans l'appelant, alors que `pwa-deploy.yml` déclare déjà le sien.
  // Retirer ce seul bloc a suffi. Ancré en début de ligne : nommer la clé en
  // commentaire pour expliquer son absence reste permis.
  assert.doesNotMatch(
    GABARIT,
    /^concurrency:/m,
    'un `concurrency` dans l’appelant fait refuser le fichier par GitHub'
  );
  // Et le réutilisable, lui, doit continuer de le porter : c'est lui qui
  // sérialise les déploiements Pages.
  assert.match(read('pwa-deploy.yml'), /^concurrency:/m);
});

test('cleanup-runs ne fait jamais entrer une entrée dans le script', () => {
  // `${{ inputs.keep }}` interpolé DANS le JavaScript exécuterait ce qu'un
  // appelant y met. Les entrées passent par `env:`.
  const source = read('cleanup-runs.yml');
  const script = source.slice(source.indexOf('script: |'));
  assert.doesNotMatch(script, /\$\{\{\s*inputs\./);
  assert.match(source, /KEEP:\s*\$\{\{ inputs\.keep \}\}/);
});

test('le docteur reçoit un jeton en CI, sinon son contrôle GitHub est muet', () => {
  // `issues-desactivees` se tait sans jeton — c'est la règle, et c'est ce qui
  // le rend inoffensif hors ligne. Mais la CI est le SEUL endroit où il peut
  // parler : sans cette ligne, le contrôle existerait sans jamais s'exécuter,
  // exactement comme `pwa-doctor` lui-même jusqu'au 05/09/2026 (une app sur
  // vingt l'appelait) et comme la spec `@a11y` qu'aucun filtre ne jouait.
  const source = read('pwa-ci.yml');
  const etape = source.slice(source.indexOf('- name: Doctor'));
  const doctor = etape.slice(0, etape.indexOf('- name: ', 10));
  assert.match(
    doctor,
    /GITHUB_TOKEN:\s*\$\{\{ github\.token \}\}/,
    'sans jeton, le contrôle des issues se tait partout — donc n’existe pas'
  );
  // Le jeton AUTOMATIQUE du run, pas un secret déclaré : un appelant n'a rien
  // à passer, et `metadata: read` suffit à lire `has_issues`.
  assert.doesNotMatch(doctor, /secrets\.GITHUB_TOKEN|secrets\.GH_TOKEN/);
});

/* ── Le déploiement signale ce qu'il change (socle 6.19.0) ─────────────── */

/** Le bloc littéral `NOM: |` d'un workflow, désindenté. */
function blocLitteral(source, nom) {
  const lignes = source.split('\n');
  const i = lignes.findIndex(l => l.trim() === `${nom}: |`);
  assert.ok(i >= 0, `${nom} introuvable`);
  const indentCle = lignes[i].length - lignes[i].trimStart().length;
  const corps = [];
  for (const l of lignes.slice(i + 1)) {
    if (l.trim() && l.length - l.trimStart().length <= indentCle) break;
    corps.push(l);
  }
  const indent = Math.min(
    ...corps.filter(l => l.trim()).map(l => l.length - l.trimStart().length)
  );
  return `${corps
    .map(l => l.slice(indent))
    .join('\n')
    .trimEnd()}\n`;
}

/** Le texte d'un job, de sa clé à la suivante. */
function job(source, nom) {
  const debut = source.indexOf(`\n  ${nom}:\n`);
  assert.ok(debut > 0, `job ${nom} absent`);
  const suite = source.slice(debut + 1).search(/\n {2}[a-z-]+:\n/);
  return source.slice(debut, suite > 0 ? debut + 1 + suite : undefined);
}

test('l’état SEO précédent est récupéré AVANT le build, sans jamais le bloquer', () => {
  const deploy = read('pwa-deploy.yml');
  const etape = deploy.indexOf('name: État SEO précédent');
  assert.ok(etape > 0, 'étape absente');
  assert.ok(etape < deploy.indexOf('npm run build'), 'après le build');
  const bloc = deploy.slice(etape, deploy.indexOf('- name: Build'));
  assert.match(bloc, /seo-state\.json/);
  assert.match(bloc, /PWA_SEO_PREVIOUS_STATE=/);
  // Tolérant : un `curl` qui échoue ne fait pas échouer l'étape.
  assert.match(bloc, /if curl -fsSL[^\n]*; then/);
  // Le build écrit la liste des URL changées HORS du site publié.
  const build = deploy.slice(deploy.indexOf('- name: Build'));
  assert.match(
    build.slice(0, build.indexOf('npm run build')),
    /PWA_SEO_CHANGED_FILE: \$\{\{ runner\.temp \}\}\/seo-changed\.json/
  );
  // La liste sort du job, avant l'envoi de l'artefact.
  assert.match(
    deploy,
    /seo-changed: \$\{\{ steps\.seo-changed\.outputs\.urls \}\}/
  );
  assert.ok(
    deploy.indexOf('id: seo-changed') < deploy.indexOf('upload-pages-artifact')
  );
});

test('le job indexnow : après le déploiement, jamais bloquant, la clé du catalogue', async () => {
  const { INDEXNOW_KEY } = await import('../apps-catalog.js');
  const deploy = read('pwa-deploy.yml');
  assert.match(deploy, /^ {6}indexnow:\n(?: {8}.*\n)*? {8}default: true/m);
  const indexnow = job(deploy, 'indexnow');
  // Après la vérification en ligne (07/11/2026) : cf.
  // `pwa-deploy-verification.test.mjs` pour la condition entière.
  assert.match(indexnow, /needs: \[build, deploy, verifier\]/);
  assert.match(indexnow, /continue-on-error: true/);
  assert.match(indexnow, /permissions: \{\}/);
  assert.match(indexnow, /&& inputs\.indexnow && /);
  assert.match(indexnow, /github\.repository_owner == 'mister-guiiug'/);
  assert.match(indexnow, /seo-changed != '\[\]'/);
  // La copie de la clé PUBLIQUE est celle du catalogue.
  assert.match(indexnow, new RegExp(`CLE: ${INDEXNOW_KEY}\\n`));
  assert.match(indexnow, /HOTE: mister-guiiug\.github\.io\n/);
  const script = blocLitteral(indexnow, 'INDEXNOW_JS');
  // Les points d'entrée comparés en entier : le relais IndexNow, et Bing en direct.
  const points = [...script.matchAll(/fetch\('([^']+)'/g)].map(m => m[1]);
  assert.deepEqual(points, [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
  ]);
  // Chaque réponse sort en annotation, lisible sans ouvrir le journal.
  assert.match(script, /::notice::IndexNow \(\$\{point\}\) : HTTP/);
  assert.match(script, /keyLocation/);
  // Une entrée n'entre jamais dans le script : elle passe par env:.
  assert.doesNotMatch(script, /\$\{\{/);
});

/** Lance un script du workflow comme la CI le fait. */
function lancer(script, args = [], env = {}) {
  return spawnSync(
    process.execPath,
    ['--input-type=module', '-e', script, ...args],
    { encoding: 'utf8', env: { ...process.env, ...env }, timeout: 20_000 }
  );
}

test('le script IndexNow ne signale rien pour une liste vide ou un autre hôte', () => {
  const script = blocLitteral(
    job(read('pwa-deploy.yml'), 'indexnow'),
    'INDEXNOW_JS'
  );
  const env = { HOTE: 'mister-guiiug.github.io', CLE: 'cle' };
  for (const URLS of [
    '[]',
    'pas du json',
    JSON.stringify(['https://exemple.org/app/', 'pas une url']),
  ]) {
    const r = lancer(script, [], { ...env, URLS });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Rien à signaler sur mister-guiiug\.github\.io\./);
  }
});

test('le 404.html du déploiement reçoit noindex, sans canonique ni robots contraires', () => {
  const deploy = read('pwa-deploy.yml');
  const script = blocLitteral(deploy, 'NOINDEX_JS');
  const dossier = mkdtempSync(join(tmpdir(), 'dwc-404-'));
  try {
    const fichier = join(dossier, '404.html');
    writeFileSync(
      fichier,
      '<!doctype html>\n<html>\n  <head>\n    <meta name="robots" content="index, follow" />\n    <link rel="canonical" href="https://o/app/" />\n    <title>App</title>\n  </head>\n  <body><div id="root"></div></body>\n</html>\n'
    );
    const r = lancer(script, [fichier]);
    assert.equal(r.status, 0, r.stderr);
    const html = readFileSync(fichier, 'utf8');
    assert.equal(html.match(/name="robots"/g).length, 1);
    assert.match(html, /<head>\n {4}<meta name="robots" content="noindex" \/>/);
    assert.doesNotMatch(html, /index, follow|canonical/);
    // Une seconde passe ne touche plus à rien.
    lancer(script, [fichier]);
    assert.equal(readFileSync(fichier, 'utf8'), html);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
  // L'étape s'applique aussi au 404.html qu'un build a déjà écrit.
  const etape = deploy.slice(deploy.indexOf('- name: SPA fallback'));
  assert.match(
    etape.slice(0, etape.indexOf('- name: URL modifiées')),
    /if \[ -f "\$BUILD_DIR\/404\.html" \]; then\n\s+node --input-type=module -e "\$NOINDEX_JS"/
  );
});

/*
 * LE KEEP-ALIVE DIT POURQUOI IL ÉCHOUE. Relevé sur mister-settle, rouge chaque
 * jour du 18 au 26/10/2026 : le projet Supabase n'existait plus dans le DNS,
 * curl sortait en 6, et `bash -e` arrêtait l'étape sur « exit code 6 », sans
 * un mot de la cause. Le script est joué tel que la CI le joue, `curl`
 * remplacé par une fonction qui rend le code HTTP et le code de sortie voulus.
 */
function pingKeepAlive(httpCode, rc) {
  const script = blocLitteral(read('pwa-supabase-keepalive.yml'), 'run');
  const faux = `curl() { printf '%s' '${httpCode}'; return ${rc}; }\n`;
  return spawnSync('bash', ['-e', '-c', faux + script], {
    encoding: 'utf8',
    env: {
      ...process.env,
      URL: 'https://abcdefghijklmnopqrst.supabase.co',
      KEY: 'cle-anon',
      TABLE: 'keep_alive',
    },
    timeout: 20_000,
  });
}

test('keep-alive : un projet absent du DNS est nommé tel, pas « exit code 6 »', () => {
  const r = pingKeepAlive('000', 6);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /::error::Projet Supabase introuvable/);
  assert.match(r.stdout, /restaurer depuis le tableau de bord Supabase/);
  // L'adresse vient d'un secret : le message ne la recopie pas.
  assert.doesNotMatch(r.stdout, /abcdefghijklmnopqrst/);
});

test('keep-alive : les autres échecs réseau, une table absente, et le succès', () => {
  const reseau = pingKeepAlive('000', 7);
  assert.equal(reseau.status, 1);
  assert.match(
    reseau.stdout,
    /::error::Projet Supabase injoignable \(curl, code 7\)/
  );

  const table = pingKeepAlive('404', 0);
  assert.equal(table.status, 1);
  assert.match(table.stdout, /HTTP 404/);
  assert.match(table.stdout, /Vérifier la table 'keep_alive'/);

  const ok = pingKeepAlive('200', 0);
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /::notice::Supabase keep-alive OK/);
});

/*
 * LA SONDE ANONYME DU KEEP-ALIVE (07/11/2026). Pendant trois jours, le jeu
 * public de miss-arcade a répondu 401 à tout visiteur anonyme — une politique
 * RLS appelait une fonction que `anon` ne peut pas exécuter — et le keep-alive
 * est resté vert : il ne lit que `keep_alive`. `anon-probe` lit en plus le
 * chemin d'un vrai visiteur. Le script est joué tel que la CI le joue, `curl`
 * remplacé par une fonction qui écrit le corps voulu dans le fichier `-o`.
 */
function sondeAnonyme({
  sonde,
  code = '200',
  corps = '[]',
  rc = 0,
  nonVide = false,
}) {
  const source = read('pwa-supabase-keepalive.yml');
  const script = blocLitteral(
    source.slice(source.indexOf('- name: Sonde anonyme')),
    'run'
  );
  const dossier = mkdtempSync(join(tmpdir(), 'dwc-sonde-anon-'));
  try {
    const appels = join(dossier, 'appels.txt');
    const faux = [
      'curl() {',
      '  local sortie="" precedent=""',
      '  for arg in "$@"; do',
      '    [ "$precedent" = "-o" ] && sortie="$arg"',
      '    case "$arg" in https://*) printf "%s\n" "$arg" >> "$APPELS" ;; esac',
      '    precedent="$arg"',
      '  done',
      '  printf "%s" "$CORPS_FAUX" > "$sortie"',
      `  printf '%s' '${code}'`,
      `  return ${rc}`,
      '}',
      '',
    ].join('\n');
    const r = spawnSync('bash', ['-e', '-c', faux + script], {
      encoding: 'utf8',
      env: {
        ...process.env,
        URL: 'https://abcdefghijklmnopqrst.supabase.co/',
        KEY: 'cle-anon',
        SONDE: sonde,
        NON_VIDE: String(nonVide),
        CORPS_FAUX: corps,
        APPELS: appels,
        RUNNER_TEMP: dossier,
      },
      timeout: 20_000,
    });
    let urls = [];
    try {
      urls = readFileSync(appels, 'utf8').split('\n').filter(Boolean);
    } catch {
      urls = [];
    }
    return { ...r, urls };
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

test('keep-alive : la sonde anonyme est optionnelle, et sans effet sans son entrée', () => {
  const source = read('pwa-supabase-keepalive.yml');
  assert.match(source, /^ {6}anon-probe:\n(?: {8}.*\n)*? {8}default: ''\n/m);
  assert.match(
    source,
    /^ {6}anon-probe-nonempty:\n(?: {8}.*\n)*? {8}default: false\n/m
  );
  const etape = source.slice(source.indexOf('- name: Sonde anonyme'));
  assert.match(etape, /if: \$\{\{ inputs\.anon-probe != '' \}\}/);
  // APRÈS le ping, qui nomme déjà un projet absent ou en pause.
  assert.ok(
    source.indexOf('- name: Sonde anonyme') > source.indexOf('keep-alive OK')
  );
  // L'entrée n'entre jamais dans le script.
  assert.doesNotMatch(blocLitteral(etape, 'run'), /\$\{\{/);
  assert.match(etape, /SONDE: \$\{\{ inputs\.anon-probe \}\}/);
});

test('keep-alive : un 401 anonyme fait échouer, avec la cause dite par PostgREST', () => {
  const r = sondeAnonyme({
    sonde: '/rest/v1/tenants?select=id&slug=eq.demo&limit=1',
    code: '401',
    corps:
      '{"code":"42501","details":null,"hint":null,"message":"permission denied for function is_super_admin"}',
  });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(
    r.stdout,
    /::error::Sonde anonyme refusée \(HTTP 401\) : un visiteur anonyme ne peut pas lire « rest\/v1\/tenants »/
  );
  assert.match(r.stdout, /permission denied for function is_super_admin/);
  // L'URL du projet, sans double barre, et le filtre tel quel.
  assert.deepEqual(r.urls, [
    'https://abcdefghijklmnopqrst.supabase.co/rest/v1/tenants?select=id&slug=eq.demo&limit=1',
  ]);
  assert.doesNotMatch(r.stdout, /abcdefghijklmnopqrst|cle-anon/);

  const interdit = sondeAnonyme({
    sonde: 'rest/v1/t',
    code: '403',
    corps: '{}',
  });
  assert.equal(interdit.status, 1);
  assert.match(interdit.stdout, /refusée \(HTTP 403\)/);

  const autre = sondeAnonyme({
    sonde: 'rest/v1/t',
    code: '500',
    corps: 'oups',
  });
  assert.equal(autre.status, 1);
  assert.match(
    autre.stdout,
    /::error::Sonde anonyme : HTTP 500 sur « rest\/v1\/t »/
  );

  const reseau = sondeAnonyme({ sonde: 'rest/v1/t', code: '000', rc: 6 });
  assert.equal(reseau.status, 1);
  assert.match(reseau.stdout, /projet injoignable \(curl, code 6\)/);
});

test('keep-alive : une réponse vide n’échoue que si anon-probe-nonempty', () => {
  const vide = sondeAnonyme({ sonde: 'rest/v1/t?select=id', corps: ' [ ]\n' });
  assert.equal(vide.status, 0, vide.stdout + vide.stderr);
  assert.match(vide.stdout, /::notice::Sonde anonyme OK \(rest\/v1\/t → 200\)/);

  const exigee = sondeAnonyme({
    sonde: 'rest/v1/t?select=id',
    corps: '[]',
    nonVide: true,
  });
  assert.equal(exigee.status, 1);
  assert.match(exigee.stdout, /répond 200 mais VIDE/);

  const pleine = sondeAnonyme({
    sonde: 'rest/v1/t?select=id',
    corps: '[{"id":1}]',
    nonVide: true,
  });
  assert.equal(pleine.status, 0, pleine.stdout + pleine.stderr);
});

test('keep-alive : la sonde ne lit que sous rest/v1/, sans espace', () => {
  for (const sonde of [
    'auth/v1/user',
    'rest/v1/',
    'https://x.test/rest/v1/t',
  ]) {
    const r = sondeAnonyme({ sonde });
    assert.equal(r.status, 1, sonde);
    assert.match(r.stdout, /doit commencer par « rest\/v1\/ »/);
    assert.deepEqual(r.urls, [], `${sonde} : curl appelé`);
  }
  const espace = sondeAnonyme({ sonde: 'rest/v1/t?select=a b' });
  assert.equal(espace.status, 1);
  assert.match(espace.stdout, /ne doit pas contenir d'espace/);
});

test('un fichier SEO vide fait échouer le build, avant la publication', () => {
  const deploy = read('pwa-deploy.yml');
  const etape = deploy.indexOf('name: Fichiers SEO non vides');
  assert.ok(etape > 0, 'étape absente');
  assert.ok(
    etape < deploy.indexOf('name: Upload Pages artifact'),
    'après la publication'
  );
  assert.ok(etape > deploy.indexOf('- name: Build'), 'avant le build');
  const script = blocLitteral(
    deploy.slice(etape, deploy.indexOf('name: Upload Pages artifact')),
    'run'
  );
  const jouer = fichiers => {
    const d = mkdtempSync(join(tmpdir(), 'seo-vide-'));
    try {
      for (const [nom, texte] of Object.entries(fichiers))
        writeFileSync(join(d, nom), texte);
      return spawnSync('bash', ['-c', script], {
        encoding: 'utf8',
        env: { ...process.env, BUILD_DIR: d },
      });
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  };
  const plan = '<urlset><url><loc>https://x/</loc></url></urlset>';
  assert.equal(jouer({ 'sitemap.xml': plan, 'llms.txt': '# X\n' }).status, 0);
  assert.equal(jouer({}).status, 0, 'un fichier absent n’est pas exigé');
  const vide = jouer({ 'sitemap.xml': plan, 'llms.txt': '' });
  assert.equal(vide.status, 1);
  assert.match(vide.stdout, /::error::llms\.txt est vide/);
  assert.equal(jouer({ 'sitemap.xml': '' }).status, 1);
  const sansUrl = jouer({ 'sitemap.xml': '<urlset></urlset>' });
  assert.equal(sansUrl.status, 1);
  assert.match(sansUrl.stdout, /aucune URL/);
});

/** L'étape de contrôle de `pwa-supabase-backup.yml`, jouée pour de vrai. */
function controleSauvegarde(env) {
  const texte = read('pwa-supabase-backup.yml');
  const etape = texte.slice(
    texte.indexOf('- name: Vérifier la connexion et le chiffrement'),
    texte.indexOf('- name: Client PostgreSQL')
  );
  return spawnSync('bash', ['-e', '-c', blocLitteral(etape, 'run')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      DB_URL: '',
      ACCESS_TOKEN: '',
      DB_PASSWORD: '',
      PROJECT_ID: '',
      PASSPHRASE: '',
      RECIPIENTS: '',
      ...env,
    },
  });
}

const CONNEXION = {
  ACCESS_TOKEN: 'jeton',
  DB_PASSWORD: 'mot de passe',
  PROJECT_ID: 'abcdefghijklmnopqrst',
};

test('sauvegarde : une clé publique suffit, sans phrase de passe', () => {
  const r = controleSauvegarde({
    ...CONNEXION,
    RECIPIENTS: 'age1premiere, age1seconde',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  // L'ancienne voie reste acceptée.
  const gpg = controleSauvegarde({
    DB_URL: 'postgresql://x',
    PASSPHRASE: 'une phrase de plus de vingt caractères',
  });
  assert.equal(gpg.status, 0, gpg.stdout + gpg.stderr);
});

test('sauvegarde : jamais de dump en clair', () => {
  const sans = controleSauvegarde(CONNEXION);
  assert.equal(sans.status, 1);
  assert.match(sans.stdout, /Aucun chiffrement/);
  const courte = controleSauvegarde({ ...CONNEXION, PASSPHRASE: 'courte' });
  assert.equal(courte.status, 1);
  assert.match(courte.stdout, /moins de 20 caractères/);
});

test('sauvegarde : une clé PRIVÉE passée en clair est refusée, sans être répétée', () => {
  const r = controleSauvegarde({
    ...CONNEXION,
    RECIPIENTS: 'AGE-SECRET-KEY-1EXEMPLE',
  });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /clé PRIVÉE/);
  assert.doesNotMatch(r.stdout, /1EXEMPLE/);
});

test('sauvegarde : la connexion incomplète nomme ce qui manque', () => {
  const r = controleSauvegarde({
    ACCESS_TOKEN: 'jeton',
    RECIPIENTS: 'age1premiere',
  });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /SUPABASE_DB_PASSWORD project-id/);
  assert.doesNotMatch(r.stdout, /manque : SUPABASE_ACCESS_TOKEN/);
  const url = controleSauvegarde({
    ...CONNEXION,
    PROJECT_ID: 'https://x.supabase.co',
    RECIPIENTS: 'age1premiere',
  });
  assert.equal(url.status, 1);
  assert.match(url.stdout, /pas la forme d'une référence/);
});
