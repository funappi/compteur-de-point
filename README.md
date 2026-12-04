# Compteur de points

Mini appli pour compter les points en direct pendant un jeu (Donjons & Dragons, soirée jeux de société…), avec classement animé façon Kahoot.

**👉 [Ouvrir l'appli](https://funappi.github.io/compteur-de-point/)**

https://funappi.github.io/compteur-de-point/

## Ce que ça fait

- Un hôte compte les points ; les invités rejoignent via le QR code et voient le classement en direct.
- Plusieurs champs par joueur (ex. PV, Force, Dextérité… pour D&D), ajout, retrait et renommage libres.
- Calculatrice rapide : on tape `+5`, `-10`, `*2` ou `/2`, sur un ou plusieurs joueurs à la fois.
- Les invités peuvent proposer des changements, l'hôte valide ou refuse.
- Classement animé, journal des points (récents, gagnés, perdus), récap vocal.
- Mode « ragebait » : titres sous les noms, événements (coup d'État, miraculé…), réglables.
- Thèmes de couleurs et ambiances (forêt, urbain, Edison, LED, donjon, néon, pixel).
- Mini-jeux d'attente et options payantes de démonstration.

## État

Version aperçu : l'écran hôte et l'écran invité sont affichés côte à côte, sans vraie synchronisation entre appareils. La version PWA (un seul téléphone par défaut, partage, installation) est en cours.

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier : `python3 -m http.server`.

## Publication

Hébergé avec GitHub Pages (branche `main`, dossier racine).
