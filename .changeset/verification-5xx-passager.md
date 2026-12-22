---
'@mister-guiiug/dev-pwa-config': patch
---

`pwa-deploy.yml` : la vérification du site en ligne rejoue un 5xx passager de l'hébergement au lieu de rougir au premier. Quand un 5xx de même origine est seul en cause, la page est rouverte dans un navigateur neuf, trois visites au plus (30 s puis 60 s d'attente). S'il disparaît, il reste un avertissement ; s'il persiste, le run échoue. Un 404, une violation CSP ou une app qui ne monte pas sans 5xx échouent toujours dès la première visite.
