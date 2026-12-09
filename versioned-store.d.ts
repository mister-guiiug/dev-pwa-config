import type { Store } from './storage.js';

/** Ce que reçoit `onWriteError` quand le stockage refuse une écriture. */
export interface VersionedStoreWriteError {
  /**
   * La clé refusée, SANS le préfixe du magasin : la clé de l'instantané
   * (`'data'` par défaut) ou une copie de côté (`'data.backup-v1'`).
   */
  key: string;
  /**
   * L'exception, quand le magasin a LEVÉ. Absente avec `./storage.js`, qui
   * l'absorbe et rend `false` : quota plein, navigation privée, données de
   * site bloquées.
   */
  cause?: unknown;
}

export interface VersionedStoreOptions<T> {
  /** Un magasin de `./storage.js`, ou un préfixe (passé à `createStore`). */
  store: Store | string;
  /** La clé de l'instantané dans le magasin. Défaut : `'data'`. */
  key?: string;
  /** La version courante du schéma. Entier ≥ 0. */
  version: number;
  /**
   * Migrations indexées par version SOURCE : `migrations[n]` transforme la
   * donnée de la version `n` vers `n + 1`. C'est le magasin qui tient le
   * compte — la migration ne transforme que la donnée.
   */
  migrations?: Record<number, (data: unknown) => unknown>;
  /**
   * Rend la donnée validée (éventuellement réparée) ou LÈVE. Typiquement
   * `schema.parse` de zod — injectée, le socle ne dépend de rien.
   */
  validate?: (data: unknown) => T;
  /**
   * L'état initial, quand il n'y a rien — ou rien d'utilisable. Tiré UNE fois
   * par magasin (puis de nouveau après `clear()`) et rendu en copie : une
   * graine aléatoire ou datée ne change pas d'une lecture à l'autre. Stable le
   * temps de la page seulement : si d'autres données renvoient à ses
   * identifiants, l'écrire (`save(load())`) à la première lecture.
   */
  seed?: () => T;
  /**
   * Copie de côté avant chaque migration (`{clé}.backup-v{n}`). Défaut : `true`.
   * Si une copie de côté est refusée, l'original reste sous la clé et AUCUNE
   * écriture ne le remplace (`save` rend `false`, `import` lève) tant que
   * la copie n'a pas pu être rangée : chaque écriture la retente d'abord.
   */
  backupBeforeMigrate?: boolean;
  /**
   * Appelée à CHAQUE écriture refusée — `save`, la migration persistée par
   * `load`, l'écriture finale d'`import`, une copie de côté — pour qu'une app
   * l'affiche une fois pour toutes au lieu de tester chaque appel. La famille
   * partage une origine, donc un `localStorage` d'environ 5 Mo : le quota
   * plein arrive. Une exception levée ici est ignorée : elle ne change pas
   * le résultat de l'écriture.
   */
  onWriteError?: (event: VersionedStoreWriteError) => void;
}

export interface VersionedStore<T> {
  /** Le magasin sous-jacent — pour composer avec `./backup.js`. */
  readonly store: Store;
  /**
   * Lit, migre, valide. Jamais de destruction silencieuse : ce qui ne se
   * comprend pas (version d'après, donnée invalide, JSON illisible) est copié
   * sous `{clé}.backup-…` AVANT le repli sur le seed. Ne lève jamais : une
   * migration que le stockage refuse de ranger rend quand même la donnée, et
   * le signale à `onWriteError`.
   */
  load(): T | null;
  /**
   * Enveloppe (`{ v, data }`) et écrit. `true` si c'est rangé, `false` si le
   * stockage a refusé — `onWriteError` est alors déjà prévenue. Ne lève pas.
   */
  save(data: T): boolean;
  /** Efface l'instantané ET ses copies de côté. Le reste du magasin survit. */
  clear(): void;
  /**
   * L'état courant en JSON indenté, enveloppe comprise. Avec un `seed`, la
   * graine tant que rien n'est écrit ; sans, `null` s'il n'y a rien.
   */
  export(): string | null;
  /**
   * Parse, migre, valide — n'écrit QUE si tout a réussi. Lève une erreur
   * lisible sinon (cause d'origine en `cause`), y compris quand le stockage
   * refuse l'écriture finale : rien n'est alors importé.
   */
  import(json: string): T;
}

export interface SeededVersionedStore<T> extends VersionedStore<T> {
  /** Avec un `seed`, il y a toujours quelque chose à charger. */
  load(): T;
}

/**
 * Un magasin versionné pour UN instantané : enveloppe `{ v, data }`, chaîne de
 * migrations qui montent d'un cran, validation injectée — et une copie de côté
 * avant toute perte possible, jamais l'inverse.
 */
export declare function createVersionedStore<T = unknown>(
  options: VersionedStoreOptions<T> & { seed: () => T }
): SeededVersionedStore<T>;
export declare function createVersionedStore<T = unknown>(
  options: VersionedStoreOptions<T>
): VersionedStore<T>;
