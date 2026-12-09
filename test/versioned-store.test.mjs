// L'instantané versionné (`versioned-store.js`) : enveloppe, migrations,
// validation — et la règle unique du module, éprouvée cas par cas : AVANT
// toute perte possible, une copie de côté ; APRÈS, le seed. Le contre-exemple
// qui a motivé le module (miss-lookhouse : version inconnue = données jetées)
// a ici son test, pour ne jamais y revenir.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { createVersionedStore } from '../versioned-store.js';
import { createStore } from '../storage.js';

/**
 * Un `Storage` conforme, en mémoire — le même gabarit que storage.test.mjs,
 * dont l'écriture peut lever comme un quota plein (`failWrite`).
 */
function fakeStorage() {
  const data = new Map();
  const storage = {
    failWrite: false,
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      if (storage.failWrite) {
        const error = new Error('The quota has been exceeded.');
        error.name = 'QuotaExceededError';
        throw error;
      }
      data.set(key, String(value));
    },
    removeItem: key => data.delete(key),
    get length() {
      return data.size;
    },
    key: index => [...data.keys()][index] ?? null,
  };
  return storage;
}

/**
 * Le quota qui refuse une clé NEUVE (la copie de côté) et accepte qu'on
 * réécrive une clé existante (l'instantané). Rend de quoi « rendre la place ».
 */
function refuseBackups() {
  const storage = globalThis.localStorage;
  const setItem = storage.setItem;
  let plein = true;
  storage.setItem = (key, value) => {
    if (plein && key.includes('.backup-')) {
      const error = new Error('The quota has been exceeded.');
      error.name = 'QuotaExceededError';
      throw error;
    }
    setItem(key, value);
  };
  return () => {
    plein = false;
  };
}

let saved;

beforeEach(() => {
  saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    value: fakeStorage(),
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  if (saved) Object.defineProperty(globalThis, 'localStorage', saved);
  else delete globalThis.localStorage;
});

/** Le magasin type des tests : version 2, deux migrations, seed, validation. */
function makeStore(overrides = {}) {
  return createVersionedStore({
    store: 'app_',
    version: 2,
    migrations: {
      // 0 -> 1 : les données d'avant l'enveloppe n'avaient pas de périodes.
      0: data => ({ ...data, periodes: ['Année'] }),
      // 1 -> 2 : le score devient un tableau.
      1: data => ({ ...data, scores: [data.score ?? 0] }),
    },
    validate: data => {
      if (!data || typeof data !== 'object' || !Array.isArray(data.scores)) {
        throw new Error('scores manquants');
      }
      return data;
    },
    seed: () => ({ periodes: [], scores: [], neuf: true }),
    ...overrides,
  });
}

/* ── La chaîne de migrations ───────────────────────────────────────────── */

test('la chaîne monte d’un cran à la fois, depuis une valeur PRÉ-enveloppe', () => {
  // Le chemin d'adoption : toutes les apps ont commencé sans enveloppe.
  // Une valeur nue vaut version 0 — la migration 0 de l'app sait quoi en faire.
  globalThis.localStorage.setItem('app_data', JSON.stringify({ score: 7 }));

  const vs = makeStore();
  const data = vs.load();

  assert.deepEqual(data.periodes, ['Année'], 'migration 0 → 1 appliquée');
  assert.deepEqual(data.scores, [7], 'migration 1 → 2 appliquée');
});

test('une migration réussie est PERSISTÉE — elle ne tourne qu’une fois', () => {
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 1, data: { score: 3 } })
  );
  let passages = 0;
  const vs = makeStore({
    migrations: {
      1: data => {
        passages += 1;
        return { ...data, scores: [data.score] };
      },
    },
  });

  vs.load();
  vs.load();

  assert.equal(passages, 1, 'le deuxième chargement lit l’état déjà migré');
  const stored = JSON.parse(globalThis.localStorage.getItem('app_data'));
  assert.equal(stored.v, 2, 'l’enveloppe écrite porte la version courante');
});

test('la copie de côté précède la migration (backupBeforeMigrate)', () => {
  const original = JSON.stringify({ v: 1, data: { score: 3 } });
  globalThis.localStorage.setItem('app_data', original);

  makeStore().load();

  assert.equal(
    globalThis.localStorage.getItem('app_data.backup-v1'),
    original,
    'l’état d’AVANT la migration est copié tel quel, octet pour octet'
  );
});

test('un trou dans la chaîne → seed, avec copie de côté', () => {
  const original = JSON.stringify({ v: 1, data: { score: 3 } });
  globalThis.localStorage.setItem('app_data', original);

  // Version 2 attendue, mais aucune migration depuis la 1 : un barreau manque.
  const vs = makeStore({ migrations: {}, backupBeforeMigrate: false });
  const data = vs.load();

  assert.equal(data.neuf, true, 'repli sur le seed');
  assert.equal(
    globalThis.localStorage.getItem('app_data.backup-v1'),
    original,
    'même sans backupBeforeMigrate, rien ne se perd sans copie'
  );
});

test('une migration qui LÈVE se traite comme un trou, pas comme un crash', () => {
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 1, data: { score: 3 } })
  );
  const vs = makeStore({
    migrations: {
      1: () => {
        throw new Error('migration cassée');
      },
    },
  });

  let data;
  assert.doesNotThrow(() => {
    data = vs.load();
  });
  assert.equal(data.neuf, true);
  assert.ok(globalThis.localStorage.getItem('app_data.backup-v1'));
});

/* ── Version inconnue : LE test du contre-exemple ──────────────────────── */

test('version d’APRÈS → seed, et JAMAIS de destruction', () => {
  // Le contre-exemple miss-lookhouse : version inconnue = données jetées à la
  // première sauvegarde. Ici : la clé principale reste INTACTE, une copie
  // double le filet, et l'app repart sur le seed.
  const futur = JSON.stringify({ v: 99, data: { scores: [1, 2, 3] } });
  globalThis.localStorage.setItem('app_data', futur);

  const vs = makeStore();
  const data = vs.load();

  assert.equal(data.neuf, true, 'l’app repart sur le seed');
  assert.equal(
    globalThis.localStorage.getItem('app_data'),
    futur,
    'la clé principale n’est PAS écrasée par le chargement'
  );
  assert.equal(
    globalThis.localStorage.getItem('app_data.backup-v99'),
    futur,
    'et une copie de côté double le filet'
  );
});

/* ── Validation ────────────────────────────────────────────────────────── */

test('la validation qui refuse → seed, la donnée malade copiée de côté', () => {
  const malade = JSON.stringify({ v: 2, data: { scores: 'pas un tableau' } });
  globalThis.localStorage.setItem('app_data', malade);

  const data = makeStore().load();

  assert.equal(data.neuf, true);
  assert.equal(
    globalThis.localStorage.getItem('app_data.backup-v2'),
    malade,
    'la donnée refusée reste récupérable'
  );
});

test('`validate` est injectée façon `schema.parse` : sa réparation fait foi', () => {
  // Le contrat zod : `parse` rend une donnée éventuellement transformée
  // (défauts appliqués, champs retirés). C'est CETTE donnée qui sort.
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 2, data: { scores: [1], intrus: 'dehors' } })
  );
  const vs = makeStore({
    validate: data => ({ scores: data.scores, repare: true }),
  });

  assert.deepEqual(vs.load(), { scores: [1], repare: true });
});

test('une valeur qui n’est pas du JSON → seed, copiée de côté', () => {
  globalThis.localStorage.setItem('app_data', '{ tronquée par un onglet tué');

  const data = makeStore().load();

  assert.equal(data.neuf, true);
  assert.equal(
    globalThis.localStorage.getItem('app_data.backup-illisible'),
    '{ tronquée par un onglet tué'
  );
});

/* ── Le contrat load/save/clear ────────────────────────────────────────── */

test('aller-retour save/load, enveloppe invisible pour l’app', () => {
  const vs = makeStore();
  assert.equal(vs.save({ periodes: [], scores: [9] }), true);

  assert.deepEqual(vs.load(), { periodes: [], scores: [9] });
  const stored = JSON.parse(globalThis.localStorage.getItem('app_data'));
  assert.deepEqual(stored, { v: 2, data: { periodes: [], scores: [9] } });
});

test('sans seed, le vide se dit `null` — pas un état inventé', () => {
  const vs = makeStore({ seed: undefined });
  assert.equal(vs.load(), null);
  assert.equal(vs.export(), null, 'et il n’y a rien à exporter');
});

test('une graine aléatoire est la MÊME d’une lecture à l’autre', () => {
  // RELEVÉ PAR miss-arcade (07/11/2026). La graine était recalculée à chaque
  // `load()` tant que rien n'était écrit : des identifiants tirés au hasard,
  // un `updatedAt = new Date()`, changeaient d'une lecture à la suivante. Son
  // administration, ouverte puis enregistrée sur un appareil vierge, se
  // voyait refuser « modifiée ailleurs » : le jeton relu n'était plus celui
  // du brouillon. Vitest ne le voyait pas (deux lectures dans la même
  // milliseconde) ; l'e2e, si.
  let tirages = 0;
  const vs = makeStore({
    seed: () => ({ periodes: [], scores: [], id: `graine-${++tirages}` }),
  });
  const premiere = vs.load();
  const seconde = vs.load();
  assert.deepEqual(seconde, premiere);
  assert.equal(seconde.id, 'graine-1');
  assert.equal(vs.export(), vs.export(), 'l’export non plus ne bouge pas');
  assert.equal(tirages, 1, 'la graine se tire une fois');
});

test('la graine rendue est une copie : la modifier ne change pas la suivante', () => {
  const vs = makeStore();
  const lue = vs.load();
  lue.scores.push(42);
  lue.neuf = false;
  assert.deepEqual(vs.load(), { periodes: [], scores: [], neuf: true });
});

test('clear() retire aussi la graine tirée : la suivante est neuve', () => {
  let tirages = 0;
  const vs = makeStore({
    seed: () => ({ periodes: [], scores: [], id: ++tirages }),
  });
  assert.equal(vs.load().id, 1);
  vs.clear();
  assert.equal(vs.load().id, 2);
});

test('clear() efface l’instantané ET ses copies, pas le reste du magasin', () => {
  // Vider ses données doit vider ses données : laisser un `backup-v1` lisible
  // trahirait la demande. Mais les autres clés de l'app survivent.
  const app = createStore('app_');
  app.set('settings', { theme: 'sombre' });
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 1, data: {} })
  );

  const vs = makeStore();
  vs.load(); // dépose une copie backup-v1 au passage
  vs.clear();

  assert.equal(globalThis.localStorage.getItem('app_data'), null);
  assert.equal(globalThis.localStorage.getItem('app_data.backup-v1'), null);
  assert.deepEqual(app.get('settings', null), { theme: 'sombre' });
});

test('un Store déjà construit s’injecte tel quel', () => {
  const app = createStore('partage_');
  const vs = makeStore({ store: app });

  vs.save({ periodes: [], scores: [1] });

  assert.equal(vs.store, app, 'exposé pour composer avec ./backup.js');
  assert.ok(globalThis.localStorage.getItem('partage_data'));
});

/* ── Export / import ───────────────────────────────────────────────────── */

test('export puis import : l’aller-retour est exact', () => {
  const vs = makeStore();
  vs.save({ periodes: ['Année'], scores: [12, 15] });

  const fichier = vs.export();
  vs.clear();
  const data = vs.import(fichier);

  assert.deepEqual(data, { periodes: ['Année'], scores: [12, 15] });
  assert.deepEqual(vs.load(), data, 'l’import a aussi persisté');
});

test('un vieux fichier passe par les migrations à l’import', () => {
  const vs = makeStore();
  const data = vs.import(JSON.stringify({ v: 0, data: { score: 4 } }));

  assert.deepEqual(data.scores, [4]);
  assert.deepEqual(data.periodes, ['Année']);
});

test('un fichier refusé n’écrit RIEN — l’état d’avant survit intact', () => {
  const vs = makeStore();
  vs.save({ periodes: [], scores: [1] });
  const avant = globalThis.localStorage.getItem('app_data');

  assert.throws(() => vs.import('{ pas du JSON'), /pas du JSON/);
  assert.throws(
    () => vs.import(JSON.stringify({ v: 2, data: { scores: 'non' } })),
    /invalide/
  );
  assert.throws(
    () => vs.import(JSON.stringify({ v: 99, data: {} })),
    /version 99/,
    'à l’import, la version d’après se refuse avec un message, pas un seed'
  );
  assert.equal(
    globalThis.localStorage.getItem('app_data'),
    avant,
    'aucune écriture avant validation complète'
  );
});

/* ── L'écriture refusée ────────────────────────────────────────────────── */

// CONSTATÉ SUR mister-uwh-tactic (09/12/2026) : « Enregistré » s'affichait,
// et le schéma disparaissait au rechargement. Toute la famille partage UNE
// origine, donc UN `localStorage` d'environ 5 Mo : le quota plein n'a rien de
// théorique. `storage.js` rendait déjà `false`, `save` aussi — mais `import()`
// et la migration persistée l'ignoraient, et rien ne permettait à l'app de
// l'apprendre sans tester chaque appel.

test('quota plein : save rend false et onWriteError reçoit la clé', () => {
  const appels = [];
  const vs = makeStore({ onWriteError: event => appels.push(event) });
  globalThis.localStorage.failWrite = true;

  assert.equal(vs.save({ periodes: [], scores: [3] }), false);
  assert.equal(appels.length, 1);
  assert.equal(appels[0].key, 'data');
  assert.equal(globalThis.localStorage.getItem('app_data'), null);
});

test('quota plein : import() lève une erreur lisible, l’état d’avant survit', () => {
  const appels = [];
  const vs = makeStore({ onWriteError: event => appels.push(event) });
  vs.save({ periodes: [], scores: [1] });
  const avant = globalThis.localStorage.getItem('app_data');
  globalThis.localStorage.failWrite = true;

  assert.throws(
    () => vs.import(JSON.stringify({ v: 2, data: { scores: [8] } })),
    /stockage a refusé l’écriture/
  );
  assert.deepEqual(
    appels.map(event => event.key),
    ['data'],
    'l’app est prévenue aussi par onWriteError'
  );
  assert.equal(globalThis.localStorage.getItem('app_data'), avant);
});

test('quota plein : la migration rend la donnée, mais le signale', () => {
  // La donnée migrée est juste — elle n'est simplement pas rangée. `load()`
  // ne lève toujours pas ; l'original reste en place, la migration rejouera.
  const original = JSON.stringify({ v: 1, data: { score: 5 } });
  globalThis.localStorage.setItem('app_data', original);
  const appels = [];
  const vs = makeStore({ onWriteError: event => appels.push(event) });
  globalThis.localStorage.failWrite = true;

  assert.deepEqual(vs.load().scores, [5]);
  assert.deepEqual(
    appels.map(event => event.key),
    ['data.backup-v1'],
    'la copie a échoué et se dit ; sans elle, la migration ne s’écrit pas'
  );
  assert.equal(globalThis.localStorage.getItem('app_data'), original);
});

test('copie refusée, clé principale acceptée : l’original n’est PAS écrasé', () => {
  // Relevé par Bugbot sur #563. Le quota refuse une clé NEUVE (la copie) et
  // accepte qu'on réécrive une clé existante (l'instantané) : sans garde, la
  // migration remplaçait le seul exemplaire d'avant, sans copie nulle part.
  const original = JSON.stringify({ v: 1, data: { score: 5 } });
  globalThis.localStorage.setItem('app_data', original);
  refuseBackups();
  const appels = [];
  const vs = makeStore({ onWriteError: event => appels.push(event) });

  assert.deepEqual(vs.load().scores, [5], 'l’app reçoit la donnée migrée');
  assert.equal(
    globalThis.localStorage.getItem('app_data'),
    original,
    'l’original reste en place : la migration rejouera'
  );
  assert.deepEqual(
    appels.map(event => event.key),
    ['data.backup-v1']
  );
});

test('copie refusée : le save() suivant ne remplace pas l’original non plus', () => {
  // Second constat de Bugbot sur #563 : `load()` rendait la donnée migrée, et
  // le premier `save()` de l'app écrasait l'original — sans copie nulle part.
  const original = JSON.stringify({ v: 1, data: { score: 5 } });
  globalThis.localStorage.setItem('app_data', original);
  const rendre = refuseBackups();
  const appels = [];
  const vs = makeStore({ onWriteError: event => appels.push(event) });

  const data = vs.load();
  assert.equal(vs.save({ ...data, scores: [9] }), false, 'refusé, et dit');
  assert.equal(globalThis.localStorage.getItem('app_data'), original);
  assert.deepEqual(
    appels.map(event => event.key),
    ['data.backup-v1', 'data.backup-v1'],
    'chaque écriture retente la copie, et son refus se dit'
  );

  // La place revient : la copie passe d'abord, l'écriture ensuite.
  rendre();
  assert.equal(vs.save({ ...data, scores: [9] }), true);
  assert.equal(globalThis.localStorage.getItem('app_data.backup-v1'), original);
  assert.deepEqual(vs.load().scores, [9]);
});

test('copie refusée : import() ne remplace pas l’original, et le dit', () => {
  const original = JSON.stringify({ v: 1, data: { score: 5 } });
  globalThis.localStorage.setItem('app_data', original);
  refuseBackups();
  const vs = makeStore();

  vs.load();
  assert.throws(
    () => vs.import(JSON.stringify({ v: 2, data: { scores: [8] } })),
    /stockage a refusé l’écriture/
  );
  assert.equal(globalThis.localStorage.getItem('app_data'), original);
});

test('copie refusée d’une donnée illisible : la graine ne l’écrase pas', () => {
  // Même règle hors migration : JSON tronqué, version d'après, donnée
  // invalide. `load()` rend la graine ; l'écrire jetterait l'original.
  globalThis.localStorage.setItem('app_data', '{"v":2,"data":{"scor');
  refuseBackups();
  const vs = makeStore();

  assert.equal(vs.load().neuf, true, 'la graine');
  assert.equal(vs.save(vs.load()), false);
  assert.equal(
    globalThis.localStorage.getItem('app_data'),
    '{"v":2,"data":{"scor'
  );
});

test('clear() lève la garde : effacer est le geste qui libère', () => {
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 1, data: { score: 5 } })
  );
  refuseBackups();
  const vs = makeStore();

  vs.load();
  vs.clear();
  assert.equal(vs.save({ periodes: [], scores: [1] }), true);
  assert.deepEqual(vs.load().scores, [1]);
});

test('sans backupBeforeMigrate, la migration s’écrit comme avant', () => {
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 1, data: { score: 5 } })
  );
  makeStore({ backupBeforeMigrate: false }).load();

  assert.equal(JSON.parse(globalThis.localStorage.getItem('app_data')).v, 2);
});

test('un Store qui LÈVE : false, et la cause transmise', () => {
  const panne = new Error('disque plein');
  const store = {
    ...createStore('casse_'),
    set: () => {
      throw panne;
    },
  };
  const appels = [];
  const vs = makeStore({ store, onWriteError: event => appels.push(event) });

  assert.equal(vs.save({ periodes: [], scores: [] }), false);
  assert.equal(appels[0].cause, panne);
  assert.throws(
    () => vs.import(JSON.stringify({ v: 2, data: { scores: [] } })),
    error => error.cause === panne
  );
});

test('un onWriteError qui lève ne change pas le résultat de l’écriture', () => {
  const vs = makeStore({
    onWriteError: () => {
      throw new Error('toast cassé');
    },
  });
  globalThis.localStorage.failWrite = true;

  assert.equal(vs.save({ periodes: [], scores: [] }), false);
});

test('chemin normal : rien n’est signalé, tout est rangé', () => {
  // Non-régression : avec un stockage qui accepte, l'option ne coûte rien.
  globalThis.localStorage.setItem(
    'app_data',
    JSON.stringify({ v: 1, data: { score: 2 } })
  );
  const appels = [];
  const vs = makeStore({ onWriteError: event => appels.push(event) });

  assert.deepEqual(vs.load().scores, [2]);
  assert.equal(vs.save({ periodes: [], scores: [4] }), true);
  assert.deepEqual(vs.import(JSON.stringify({ v: 2, data: { scores: [6] } })), {
    scores: [6],
  });
  assert.deepEqual(vs.load(), { scores: [6] });
  assert.deepEqual(appels, []);
});
