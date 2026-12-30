---
'@mister-guiiug/dev-pwa-config': minor
---

`pwa-supabase-backup.yml` : la sauvegarde se chiffre vers une clé **publique**
age (`age-recipients`) et se connecte avec les secrets déjà posés pour les
migrations (`SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `project-id`). Un
dépôt qui migre par la CI n'a donc aucun secret à ajouter, et GitHub ne peut
pas relire ce qu'il écrit. `SUPABASE_DB_URL` et `BACKUP_PASSPHRASE` restent
acceptés.
