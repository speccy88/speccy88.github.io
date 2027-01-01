# speccy88 · Frédérick Blais

[Visiter le portfolio](https://speccy88.github.io/) · [Jeux](https://speccy88.github.io/#jeux) · [Développement](https://speccy88.github.io/#developpement) · [Applications](https://speccy88.github.io/#applications) · [Labo](https://speccy88.github.io/#labo)

![Charlie, le chien cybernétique de speccy88, et un aperçu des projets](art/partage.jpg)

## Modifier le portfolio

Le site est publié par GitHub Pages depuis la racine de la branche `main`. Le fichier [index.html](https://github.com/speccy88/speccy88.github.io/edit/main/index.html) contient les textes, les liens, les fiches et les mots-clés de recherche. Pour une correction, utilise le crayon sur GitHub et enregistre la modification sur `main`.

- **Jeu en ligne** — Duplique une carte `article.game` et sa fiche `article.sheet`. Remplace le nom, les liens, les images, les légendes et les identifiants. Conserve la correspondance entre `data-link="#mon-jeu"`, `id="mon-jeu"` et le lien d’aperçu `#mon-jeu-apercu`.
- **Application** — Duplique une entrée `article.app` dans la section `applications`, puis adapte les liens de la démo et du dépôt.
- **Recherche** — Chaque entrée portant `data-search` est indexée automatiquement avec ses mots-clés, sa catégorie et sa vignette.
- **Présentation** — Les couleurs et les adaptations mobiles se trouvent dans [style.css](style.css). Les filtres, le carrousel, la recherche et le lecteur vidéo sont dans [site.js](site.js).

Pour tester une modification sur ton ordinateur, exécute `python3 -m http.server 8080` dans ce dossier, puis ouvre [la version locale](http://localhost:8080/). Aucune compilation n’est requise.

## Vidéos des jeux

La [vidéo de Dungeon Master](https://speccy88.github.io/#video-dungeon-master) est intégrée à la section Jeux. Pour la remplacer, modifie l’adresse du lecteur YouTube et le lien direct dans `#video-dungeon-master`.

Chaque carte indique le chemin de son extrait dans `data-demo`. Pour ajouter une démo, place une courte vidéo MP4 (H.264, format 2:1, sans piste audio) dans `demos/`. Laisse l’attribut de côté pour une carte sans vidéo.

Après sept secondes de visibilité continue, la vidéo de la carte se charge et tourne en boucle. Elle s’arrête lorsque la vignette sort de la vue ou qu’une fenêtre s’ouvre. En mode de réduction des animations ou d’économie de données signalé par le navigateur, le bouton de lecture remplace le démarrage automatique.

Les extraits présentent les jeux en ligne, les captures des jeux Triforge et Kobo Deluxe Go sous PPSSPP. La démo de Descent Go présente les commandes par un montage des [captures du portage PSP](https://github.com/speccy88/descent-psp-go/tree/main/docs/evidence).

## Visuels et crédits

- [Charlie en haute définition](art/charlie.png) et ses déclinaisons pour le web sont dans `art/`. Les captures des projets sont dans `apercus/`.
- La présentation s’inspire de la [page MicroDuck de Pollen Robotics](https://pollen-robotics.com/microduck/). Les polices Anton et DM Sans, ainsi que les icônes Lucide, ont leurs [licences dans ce dossier](licences/).
- Les deux vidéos d’essai de MicroDuck proviennent du [projet MicroDuck Jenga](https://github.com/speccy88/microduck-jenga-sim/tree/main/media), qui utilise [MicroDuck RL de Pollen Robotics](https://github.com/pollen-robotics/microduck_rl). Les vidéos sont reprises sans modification et les images d’aperçu en sont extraites. Ces médias sont sous [licence CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Les jeux, les logiciels et leurs ressources conservent les conditions de leurs dépôts respectifs.
