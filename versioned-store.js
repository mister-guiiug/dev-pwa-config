/**
 * Un instantané versionné : enveloppe, chaîne de migrations, validation.
 *
 * PROMU, PAS INVENTÉ. C'est le besoin le plus recopié du parc APRÈS l'accès au
 * stockage lui-même : `miss-uwh/src/shared/lib/storage.ts` et
 * `miss-genius/src/shared/lib/storage.ts` sont deux fichiers JUMEAUX — même
 * enveloppe versionnée, même `runMigrations` indexé par version source, même
 * validation zod, même contrat `load/save/clear/export/import` — copiés-collés
 * à la virgule près. `miss-badminton/src/storage.ts` y ajoutait la seule idée
 * qui manquait aux jumeaux : une copie de côté (`mb_backup_v{n}`) AVANT toute
 * transformation destructrice.
 *
 * LE CONTRE-EXEMPLE QUI JUSTIFIE LE MODULE. Dans
 * `miss-lookhouse/src/store/persistence.ts`, une version inconnue rend `null` :
 * les données sont JETÉES à la première sauvegarde qui suit. Un utilisateur qui
 * ouvre l'app depuis un onglet resté sur l'ancienne version, ou après un
 * retour arrière de déploiement, perd tout — sans un message. Ici, la règle
 * est unique et sans exception : AVANT toute perte possible, une copie de côté
 * (`{clé}.backup-…`), déterministe donc bornée ; APRÈS, le seed. Jamais de
 * destruction silencieuse.
 *
 * TROIS DÉCISIONS DE PROMOTION :
 *
 * 1. **La validation est INJECTÉE** (`validate: (data) => data | throw`), pas
 *    importée. Les jumeaux appellent `appDataSchema.safeParse` ; le socle n'a
 *    aucune dépendance et n'en prend pas — l'app passe `schema.parse`, ou une
 *    garde maison, ou rien.
 * 2. **La migration ne transforme QUE la donnée.** Chez les jumeaux, chaque
 *    migration devait penser à réécrire `version: n + 1` dans la donnée — un
 *    oubli et la boucle relisait la même version. Ici le magasin tient le
 *    compte : une migration par version source, chacune monte d'un cran.
 * 3. **La migration réussie est PERSISTÉE.** Les jumeaux re-migraient à chaque
 *    chargement tant que l'app n'avait pas sauvegardé ; une migration doit
 *    tourner une fois.
 *
 * L'ÉCRITURE REFUSÉE SE DIT. Toute la famille partage UNE origine
 * (`mister-guiiug.github.io`), donc UN `localStorage` d'environ 5 Mo : le
 * quota plein n'a rien de théorique. Constaté sur mister-uwh-tactic le
 * 09/12/2026 — « Enregistré » à l'écran, le schéma perdu au rechargement.
 * `save` rendait déjà `false`, mais `import()` et la migration persistée
 * ignoraient ce retour, et l'app n'avait aucun moyen de l'apprendre sans
 * tester chaque appel. Désormais : chaque écriture refusée appelle
 * `onWriteError`, et `import()` lève au lieu de rendre des données qui ne
 * sont pas rangées.
 *
 * COMPLÉMENTARITÉ. L'accès au stockage vient de `./storage.js` (`createStore`),
 * qui absorbe déjà les quatre façons dont `localStorage` lève — rien n'est
 * recopié ici. Tout passe par le magasin en JSON : `./backup.js`, qui exporte
 * les valeurs BRUTES d'un préfixe, emporte donc l'enveloppe, ses copies de
 * côté, et les restaure telles quelles. Pour un secret, voir
 * `./secure-storage.js` ; pour du volume ou des `Blob`, voir `./idb.js`.
 */
import { createStore } from './storage.js';

/**
 * Un magasin versionné pour UN instantané : l'état complet d'une app sous une
 * clé, enveloppé de sa version (`{ v, data }`).
 *
 * @param {{
 *   store: import('./storage.js').Store | string,
 *   key?: string,
 *   version: number,
 *   migrations?: Record<number, (data: unknown) => unknown>,
 *   validate?: (data: unknown) => unknown,
 *   seed?: () => unknown,
 *   backupBeforeMigrate?: boolean,
 *   onWriteError?: (event: { key: string, cause?: unknown }) => void,
 * }} options `store` accepte un magasin de `./storage.js` ou un préfixe ;
 *   `migrations` est indexé par version SOURCE, chaque fonction monte d'un
 *   cran ; `validate` rend la donnée (éventuellement réparée) ou lève —
 *   typiquement `schema.parse` de zod, sans que le socle dépende de zod ;
 *   `onWriteError` est appelée à chaque écriture refusée (clé SANS le
 *   préfixe du magasin, `cause` quand le magasin a levé).
 */
export function createVersionedStore(options) {
  const {
    key = 'data',
    version,
    migrations = {},
    validate = data => data,
    seed,
    backupBeforeMigrate = true,
    onWriteError,
  } = options;

  if (!Number.isInteger(version) || version < 0) {
    throw new TypeError('versioned-store: `version` doit être un entier ≥ 0');
  }

  const store =
    typeof options.store === 'string'
      ? createStore(options.store)
      : options.store;

  /**
   * La graine, TIRÉE UNE FOIS, rendue en copie. Relevé par miss-arcade le
   * 07/11/2026 : recalculée à chaque `load()`, une graine aux identifiants
   * aléatoires ou datée (`new Date()`) changeait d'une lecture à l'autre tant
   * que rien n'était écrit ; un brouillon relu puis enregistré se croyait
   * « modifié ailleurs ». La copie empêche qu'une app qui modifie l'objet lu
   * ne change la graine suivante. Stable le temps de la page, pas au-delà :
   * si d'autres données renvoient à ses identifiants, l'app l'écrit
   * (`save(load())`) à la première lecture.
   */
  let seeded;
  const fresh = () => {
    if (!seed) return null;
    if (seeded === undefined) seeded = { value: seed() };
    try {
      return structuredClone(seeded.value);
    } catch {
      // Une graine qui ne se copie pas (fonction, instance) : comme avant.
      return seed();
    }
  };

  /**
   * Une écriture, et son verdict. Échoue si le magasin rend `false` — ce que
   * fait `./storage.js` quand `setItem` lève (quota, navigation privée) — ou
   * s'il LÈVE lui-même : un magasin injecté n'a pas promis de ne jamais
   * lever, et `load()` l'a promis. `onWriteError` est prévenue ; si elle lève
   * à son tour, c'est ignoré : un toast cassé ne doit pas changer le résultat.
   *
   * @param {string} target la clé écrite, sans le préfixe du magasin
   * @param {() => unknown} attempt
   * @returns {{ ok: boolean, cause?: unknown }}
   */
  const write = (target, attempt) => {
    /** @type {{ ok: boolean, cause?: unknown }} */
    let outcome;
    try {
      // `!== false` et non `=== true` : un magasin maison qui ne rend rien
      // écrivait hier sans être compté en échec ; il ne l'est pas davantage.
      outcome = { ok: attempt() !== false };
    } catch (cause) {
      outcome = { ok: false, cause };
    }
    if (!outcome.ok && onWriteError) {
      try {
        onWriteError(
          outcome.cause === undefined
            ? { key: target }
            : { key: target, cause: outcome.cause }
        );
      } catch {
        /* le signal ne décide pas de l'écriture */
      }
    }
    return outcome;
  };

  /**
   * La copie de côté, AVANT toute perte possible. Clé déterministe
   * (`{clé}.backup-v{n}` ou `{clé}.backup-illisible`), donc bornée : relire
   * cent fois la même donnée malade n'écrit pas cent copies — c'est ce qui
   * distingue ce filet du `_invalid_${Date.now()}` de miss-badminton, qui
   * pouvait remplir le stockage.
   */
  const shelter = (raw, tag) => {
    const target = `${key}.backup-${tag}`;
    const ok = write(target, () => store.setRaw(target, raw)).ok;
    unsheltered = ok ? null : { raw, tag };
    return ok;
  };

  /**
   * SANS COPIE, PAS D'ÉCRASEMENT. L'original qu'une copie de côté devait
   * protéger, quand elle a été refusée : il est encore sous la clé, et c'est
   * le seul exemplaire. Tant qu'il l'est, toute écriture de la clé retente
   * d'abord la copie ; refusée encore, l'écriture est refusée aussi — et dite
   * (`onWriteError`, clé de la copie). Rendre la place est le geste de l'app
   * (exporter, effacer) ; jeter l'original sans le dire n'en est pas un.
   *
   * @type {{ raw: string, tag: string } | null}
   */
  let unsheltered = null;

  /** La copie due a-t-elle été rangée — ou l'original n'est-il plus là ? */
  const sheltered = () => {
    if (unsheltered === null) return true;
    if (store.getRaw(key) !== unsheltered.raw) {
      unsheltered = null; // remplacé par ailleurs : plus rien à protéger
      return true;
    }
    return shelter(unsheltered.raw, unsheltered.tag);
  };

  /**
   * L'enveloppe, ou `null`. Une valeur d'avant l'enveloppe — les apps ont
   * toutes commencé sans — vaut version 0 : c'est le chemin d'adoption, la
   * migration `0` de l'app sait quoi en faire.
   */
  const normalize = value => {
    if (value === null || value === undefined) return null;
    if (
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof (/** @type {{ v?: unknown }} */ (value).v) === 'number' &&
      'data' in value
    ) {
      return /** @type {{ v: number, data: unknown }} */ (value);
    }
    return { v: 0, data: value };
  };

  /**
   * Monte la chaîne d'un cran à la fois. `null` si un barreau manque —
   * l'appelant décide (copie de côté au chargement, refus à l'import).
   *
   * @param {{ v: number, data: unknown }} envelope
   */
  const upgrade = envelope => {
    let data = envelope.data;
    for (let from = envelope.v; from < version; from += 1) {
      const step = migrations[from];
      if (typeof step !== 'function') return null;
      data = step(data);
    }
    return { v: version, data };
  };

  /** Enveloppe et écrit ; le verdict complet, cause comprise. */
  const persist = data =>
    sheltered()
      ? write(key, () => store.set(key, { v: version, data }))
      : { ok: false };

  /**
   * Enveloppe et écrit. `false` si le stockage a refusé — `onWriteError` est
   * alors déjà prévenue.
   *
   * @param {unknown} data
   */
  const save = data => persist(data).ok;

  /**
   * Lit, migre, valide. Rend le seed (ou `null` sans seed) quand il n'y a
   * rien — ou quand il y a quelque chose d'inutilisable, TOUJOURS copié de
   * côté d'abord. Une migration réussie est persistée dans la foulée.
   */
  const load = () => {
    unsheltered = null;
    const raw = store.getRaw(key);
    if (raw === null) return fresh();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Tronquée par un onglet tué, ou écrite hors JSON : illisible ne veut
      // pas dire bon à jeter.
      shelter(raw, 'illisible');
      return fresh();
    }

    const envelope = normalize(parsed);
    if (envelope === null) return fresh();

    // Version d'APRÈS — un onglet resté ouvert sur la nouvelle version a
    // écrit, puis l'utilisateur rouvre l'ancienne ; ou un déploiement est
    // revenu en arrière. On n'y comprend rien, on ne JETTE rien : la clé
    // principale reste intacte, la copie double le filet.
    if (envelope.v > version) {
      shelter(raw, `v${envelope.v}`);
      return fresh();
    }

    let migrated = envelope;
    // La copie demandée a-t-elle été rangée ? Refusée, la migration ne
    // s'écrira pas : l'original serait remplacé sans filet.
    let backedUp = !backupBeforeMigrate;
    if (envelope.v < version) {
      if (backupBeforeMigrate) backedUp = shelter(raw, `v${envelope.v}`);
      try {
        migrated = upgrade(envelope);
      } catch {
        migrated = null; // une migration a levé : même traitement qu'un trou
      }
      if (migrated === null) {
        if (!backupBeforeMigrate) shelter(raw, `v${envelope.v}`);
        return fresh();
      }
    }

    let data;
    try {
      data = validate(migrated.data);
    } catch {
      const alreadyTried = envelope.v < version && backupBeforeMigrate;
      if (!alreadyTried) shelter(raw, `v${envelope.v}`);
      return fresh();
    }

    // Une migration doit tourner UNE fois : l'état migré est écrit tout de
    // suite, pas au bon vouloir de la première sauvegarde de l'app. Refusée,
    // l'écriture se signale (`onWriteError`) sans priver l'app de sa donnée :
    // l'original reste en place, la migration rejouera au prochain chargement.
    //
    // SANS COPIE, PAS D'ÉCRASEMENT. Si la copie demandée (`backupBeforeMigrate`)
    // a été refusée, l'état migré n'est pas écrit : il remplacerait le seul
    // exemplaire d'avant la migration. L'app reçoit sa donnée, l'original
    // reste en place, et la migration rejouera — avec sa copie, une fois la
    // place revenue.
    if (envelope.v < version && backedUp) save(data);
    return data;
  };

  return {
    /** Le magasin sous-jacent — pour composer avec `./backup.js`. */
    store,

    load,

    save,

    /**
     * Efface l'instantané ET ses copies de côté. Vider ses données doit vider
     * ses données : laisser traîner un `backup-v2` lisible trahirait la
     * demande. Le reste du magasin n'est pas touché.
     */
    clear() {
      seeded = undefined;
      unsheltered = null;
      store.remove(key);
      for (const stored of store.keys()) {
        if (stored.startsWith(`${key}.backup-`)) store.remove(stored);
      }
    },

    /**
     * L'état courant — migré, validé — en JSON indenté, enveloppe comprise :
     * le fichier réimporté demain par une app plus récente passera par ses
     * migrations. Avec un `seed`, la graine tant que rien n'est écrit ;
     * sans, `null` s'il n'y a rien à exporter.
     */
    export() {
      const data = load();
      if (data === null) return null;
      return JSON.stringify({ v: version, data }, null, 2);
    },

    /**
     * Parse, migre, valide — et n'écrit QUE si tout a réussi : un fichier
     * refusé laisse l'état exactement comme avant. Lève une erreur lisible
     * sinon (l'écran d'import doit pouvoir l'afficher), la cause d'origine en
     * `cause`. Y compris quand le STOCKAGE refuse l'écriture finale : rendre
     * la donnée ferait croire à un import réussi que le rechargement défait.
     */
    import(json) {
      let parsed;
      try {
        parsed = JSON.parse(json);
      } catch (cause) {
        throw new Error(
          'versioned-store: fichier illisible — ce n’est pas du JSON',
          { cause }
        );
      }
      const envelope = normalize(parsed);
      if (envelope === null) {
        throw new Error('versioned-store: fichier vide');
      }
      // À l'import, la version d'après se REFUSE au lieu de se contourner :
      // l'utilisateur tient le fichier, le message lui dit quoi en faire.
      if (envelope.v > version) {
        throw new Error(
          `versioned-store: version ${envelope.v} inconnue — fichier exporté par une version plus récente de l’app ?`
        );
      }
      let migrated = envelope;
      if (envelope.v < version) {
        try {
          migrated = upgrade(envelope);
        } catch (cause) {
          throw new Error(
            `versioned-store: la migration depuis la version ${envelope.v} a échoué`,
            { cause }
          );
        }
        if (migrated === null) {
          throw new Error(
            `versioned-store: aucune chaîne de migrations depuis la version ${envelope.v}`
          );
        }
      }
      let data;
      try {
        data = validate(migrated.data);
      } catch (cause) {
        throw new Error(
          'versioned-store: fichier invalide — le format ne correspond pas à cette application',
          { cause }
        );
      }
      const { ok, cause } = persist(data);
      if (!ok) {
        throw new Error(
          'versioned-store: le stockage a refusé l’écriture (plein ou indisponible) — rien n’a été importé',
          cause === undefined ? undefined : { cause }
        );
      }
      return data;
    },
  };
}
