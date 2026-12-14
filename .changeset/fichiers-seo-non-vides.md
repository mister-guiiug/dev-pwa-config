---
'@mister-guiiug/dev-pwa-config': patch
---

`pwa-deploy.yml` : le build échoue avant la publication si `sitemap.xml`, `llms.txt`, `robots.txt` ou `seo-state.json` est vide, ou si `sitemap.xml` ne contient aucune URL. Relevé du 14/12 : mister-contrib servait un plan de site et un `llms.txt` à 0 octet derrière un déploiement vert.
