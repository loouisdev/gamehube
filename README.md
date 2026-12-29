# gamehube

Site vitrine d'une seule page pour **Louis** (15 ans, développeur, Bruxelles) :
une salle d'arcade rétro où l'on choisit entre deux jeux.

| Jeu | Lien (même onglet) | Mention |
| --- | --- | --- |
| Fortnite | https://www.amazon.com.be/luna/fortnite | via Amazon Luna |
| Rocket League | https://play.geforcenow.com/mall/#/layout/games/rocket-league | via GeForce NOW |

## Ce qu'il y a dans le dépôt

- `index.html` : la page (une seule page, deux cartes de jeu).
- `styles.css` : le décor (borne d'arcade, néons, scanlines, écran qui s'allume).
- `script.js` : bips de survol (Web Audio, désactivables), petits dessins pixel qui
  bougent dans les écrans, animation d'allumage.
- `assets/fonts/gamehube-pixel.woff2` : police pixel maison (« Gamehube Pixel »,
  dessinée à la main pour ce site, 5×7 pixels). `tools/build_font.py` permet de la
  régénérer.
- `favicon.svg` : icône pixel.

## Sans service externe

Tout est local : aucune base de données, aucun compte, aucun traceur, aucun CDN,
aucune police distante. Les seuls liens sortants sont les deux jeux.

## Voir le site en local

```bash
python3 -m http.server 3000
# puis ouvrir http://localhost:3000
```

## Déploiement

Le site est hébergé sur Vercel (projet `gamehube`), relié à ce dépôt GitHub.
Chaque envoi sur `main` redéploie la production automatiquement.
