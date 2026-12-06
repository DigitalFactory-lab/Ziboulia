# Marchand de l’inimaginable

Support d’atelier d’argumentation orale pour la Digital Factory. Ouvrir `index.html` dans un navigateur récent pour utiliser le site. Le prologue audio, les illustrations et les polices sont inclus.

## Coup du sort

Quand tous les groupes ont tiré leur défi, le formateur appuie sur la touche **T** depuis le marché, ou sur « Les étals du royaume », juste au-dessus de « Les six défis ». Le tonnerre retentit. Pendant que le titre « Coup du sort » reste affiché, le formateur invite les stagiaires à piocher dans le paquet physique. Un appui sur l’écran ou la touche Échap ramène au marché.

## Tirage des défis

Chaque défi ouvert pendant la séance, par le tirage ou en cliquant sur sa carte, reçoit l’étiquette « Attribué ». « Tirer un défi » ne pioche que parmi les défis restants, ce qui évite de donner le même objet à deux groupes. Le lien « Remettre les six défis en jeu », sous les cartes, efface les étiquettes avant une nouvelle séance. Les étiquettes résistent à un rechargement de la page et repartent à zéro dans un nouvel onglet.

## La traversée de Ziboulia (pendant les tournages)

Pendant qu’un binôme tourne sa scène au Rapidmooc, le reste du groupe joue sur le grand écran à un jeu de plateau : « Pendant le tournage : la traversée » sur la page du marché, ou l’adresse `#plateau`.

- Deux grandes équipes, deux pions : les Flocons contre les Allumettes. Le formateur coupe le groupe en deux ; un binôme qui part tourner quitte simplement son équipe et la rejoint à son retour. Le dé désigne l’équipe qui commence.
- 36 cases du quai au comptoir du marchand. **Étal** : quelqu’un qui n’a pas encore parlé relève un défi de parole de 30 secondes ; l’autre équipe juge et dit pourquoi (+2 cases). **Question** : une question sur le conte (+1 case). **Coup du sort** : une surprise. **Dirigeable** et **toboggan de confiture** : on monte ou on redescend. **Sieste** : on passe un tour.
- La première équipe au comptoir gagne.
- La partie est gardée si la page est rechargée. « Nouvelle partie » demande une confirmation. Le son des cartes peut être coupé.
- Textes des défis, questions et coups du sort : en tête de `plateau.js`.

## Fin de l’atelier

Sur la page du débriefing, « Fermer la boutique » lance le film de clôture (`assets/fin.mp4`, sans musique : clapotis de l’eau et lumière qui s’éteint, fondu sur la dernière seconde), puis la plaque « Fin » apparaît avec ses scintillements. « Passer » saute le film ; un clic sur la plaque ou la touche Échap ramène au débriefing.

## Polices

DM Sans et Playfair Display sont hébergées dans `assets/fonts` (licence SIL Open Font License 1.1, textes joints). Le site garde donc son apparence sur un réseau qui bloque Google Fonts.

## GitHub Pages

Placer ces fichiers à la racine du dépôt. Dans **Settings → Pages**, sous **Build and deployment**, choisir **Deploy from a branch**, puis `main` et `/(root)`.

## Sources pédagogiques

Le projet reprend les six défis du diaporama et les quatre phases de la fiche pédagogique. La narration est une adaptation originale pour le site, lue par la voix Adrien dans l’enregistrement fourni. Le portrait et les six défis utilisent les visuels 4K fournis, exportés en WebP pour le site. L’illustration de la boutique provient du diaporama. Le rôle précis du troisième joueur et le second tour figurent parmi les points à valider dans la fiche.
