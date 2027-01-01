# Compteur de points

Appli web (PWA) pour compter les points en direct pendant un jeu : soirée jeux de société, Donjons & Dragons, etc. Classement animé façon Kahoot.

**👉 [Ouvrir l'appli](https://funappi.github.io/compteur-de-point/)**

https://funappi.github.io/compteur-de-point/

## Utilisation

- **Un seul téléphone par défaut** : vous comptez les points seul, sans rien partager.
- **Partager** : l'icône de partage en haut ouvre un QR code. Les autres le scannent (ou ouvrent le lien) et suivent le classement sur leur téléphone. En mode « ils voient et proposent », ils peuvent proposer des changements que vous validez ou refusez.
- **Roue crantée** : tous les réglages (général, apparence, sons et voix, titres, avancé).
- **Barre du bas** : Classement, Joueurs, Journal, Jeux.
- **Calculatrice** : tapez `+5`, `-10`, `*2` ou `/2` sur un ou plusieurs joueurs à la fois. Vous choisissez si la sélection reste sur le même joueur ou passe au suivant.
- Plusieurs champs par joueur (modèle Donjons & Dragons : PV, Force, Dextérité…), journal des points, récap vocal, ragebait (titres et événements), thèmes et ambiances, mini-jeux d'attente.
- Les options payantes sont cachées par défaut (Réglages, Avancé). Elles ne sont qu'une démonstration, sans vrai paiement.
- La partie est enregistrée sur l'appareil : elle survit au rechargement. « Nouvelle partie » est dans Réglages, Général.

## Installer sur le téléphone

Android : menu du navigateur, « Installer l'application ». iPhone : Partager, « Sur l'écran d'accueil ». L'appli marche ensuite en plein écran et hors ligne (hors partage).

## Partage en direct

Le partage utilise WebRTC avec [PeerJS](https://peerjs.com). L'hôte garde l'appli ouverte et envoie l'état de la partie aux invités. Le service gratuit de PeerJS ne sert qu'à mettre les téléphones en relation : aucune donnée de partie n'y est stockée. Il faut donc une connexion internet pour partager. Tant que le partage est actif, l'écran de l'hôte reste allumé.

## Structure

```
index.html            page unique
manifest.webmanifest  installation PWA
sw.js                 service worker (hors ligne)
css/                  style.css (thèmes), extra.css (ambiances), app.css (mise en page mobile)
js/                   app.js (cœur), qr.js (générateur de QR), net.js (partage), store.js (sauvegarde), …
icons/                favicon et icônes de l'appli
```

## Publier sur GitHub Pages

Settings, Pages, branche `main`, dossier `/ (root)`. Tous les chemins sont relatifs : l'appli fonctionne dans un sous-dossier comme `/compteur-de-point/`. À chaque mise en ligne, incrémenter `VERSION` dans `sw.js` pour que les téléphones récupèrent la nouvelle version.

## Lancer en local

```
python3 -m http.server
```

puis ouvrir http://localhost:8000 (le service worker demande http://localhost ou https).

## Suite prévue

Paiement réel des options (Google Pay).

## Licence

Ce projet est distribué sous la licence [PolyForm Noncommercial 1.0.0](LICENSE) : utilisation, modification et partage libres pour tout **usage non commercial**.

**Usage commercial : contacte-moi pour une licence séparée** — [Funappi](https://github.com/funappi).

Made by [Funappi](https://github.com/orgs/funappi/repositories)
