# Meteo-Publique

Application web front-end (HTML, CSS, JavaScript) qui consomme l'API publique Open-Meteo pour afficher la meteo actuelle et une prevision sur 3 jours pour une ville.

## Apercu

Ce projet a ete construit comme un MVP pour demontrer :

- la consommation d'une API publique,
- la structuration de donnees recues depuis une API,
- la gestion des etats de chargement,
- la gestion des erreurs cote client,
- l'accessibilite de base et le responsive design.

## Fonctionnalites

- Recherche meteo par ville.
- Affichage des informations actuelles : temperature, vent, condition meteo.
- Previsions sur 3 jours.
- Affichage compare des donnees brutes API et des donnees structurees par l'application.
- Interface bilingue : francais et anglais.
- Theme clair/sombre avec persistance des preferences (localStorage).
- Interface responsive (mobile et desktop).

## APIs utilisees

- Geocoding (recherche de ville) :
  - `https://geocoding-api.open-meteo.com/v1/search`
- Meteo (conditions actuelles + previsions) :
  - `https://api.open-meteo.com/v1/forecast`

## Stack technique

- HTML5
- CSS3
- JavaScript (Vanilla)

## Arborescence

```
.
|-- index.html
|-- README.md
|-- assets/
|-- css/
|   `-- style.css
`-- js/
  `-- app.js
```

## Lancer le projet en local

Comme il s'agit d'un site statique, plusieurs options sont possibles.

### Option 1 - Ouverture directe

Ouvrez simplement `index.html` dans votre navigateur.

### Option 2 - Serveur local (recommande)

Si vous avez Node.js :

```bash
npx serve .
```

Puis ouvrez l'URL affichee dans le terminal.

## Utilisation

1. Saisir un nom de ville (ex: Paris).
2. Cliquer sur le bouton de recherche.
3. Consulter la meteo actuelle et la prevision sur 3 jours.
4. Utiliser les boutons d'en-tete pour :
   - changer de langue (FR/EN),
   - basculer entre mode clair et mode sombre.

## Gestion des etats

- Chargement : message visible pendant les appels API.
- Erreurs gerees :
  - ville vide,
  - ville introuvable,
  - erreur de geolocalisation API,
  - erreur de recuperation meteo,
  - erreur inconnue.

## Persistance des preferences

L'application stocke les preferences utilisateur dans le navigateur :

- `meteo-public-lang` : langue courante,
- `meteo-public-theme` : theme courant.

## Credits

- Conception : M.G.N CodeWave
- Donnees meteo : Open-Meteo

## Licence

Projet a but educatif/demo. Vous pouvez ajouter ici la licence de votre choix (MIT, Apache-2.0, etc.).
