---
'@mister-guiiug/dev-pwa-config': minor
---

`versioned-store` : l'écriture refusée se dit. Toute la famille partage une origine (`mister-guiiug.github.io`), donc un seul `localStorage` d'environ 5 Mo, et le quota plein n'a rien de théorique : le 09/12/2026, mister-uwh-tactic affichait « Enregistré » puis perdait le schéma au rechargement. `storage.js` (`writeJson`, et donc `Store.set`) rendait déjà `false` quand `setItem` levait, et `save()` transmettait ce booléen ; mais `import()` l'ignorait et rendait des données qui n'étaient pas rangées, la migration persistée par `load()` aussi, et une app n'avait aucun moyen de l'apprendre sans tester chaque appel.

- Nouvelle option `onWriteError({ key, cause? })`, appelée à chaque écriture refusée : `save`, migration persistée par `load`, écriture finale d'`import`, copie de côté. `key` est la clé sans le préfixe du magasin (`'data'`, `'data.backup-v1'`) ; `cause` n'est présente que si le magasin a levé. Une exception levée par le rappel est ignorée.
- `import()` lève désormais une erreur lisible (« le stockage a refusé l'écriture… rien n'a été importé ») quand l'écriture finale échoue ; l'état d'avant reste intact.
- `save()` rend toujours `true` ou `false`, et ne lève plus si un magasin injecté lève : il rend `false` et transmet l'exception en `cause`. `load()` ne lève toujours pas ; une migration non rangée rend la donnée et rejouera au chargement suivant. Et si la copie de côté demandée (`backupBeforeMigrate`) est refusée, la migration n'est **pas écrite** : elle remplacerait le seul exemplaire d'avant — avant ce changement, un magasin qui levait sur la copie interrompait `load()` avant cette écriture.

Migration facultative : rien ne change pour l'app qui ignore le retour de `save()`. Celle qui veut prévenir l'utilisateur passe `onWriteError` (un toast, une bannière) ; l'écran d'import, qui attrapait déjà les erreurs d'`import()`, affiche maintenant aussi celle du stockage plein.
