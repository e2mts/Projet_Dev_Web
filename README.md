# Projet_Dev_Web : location de matériel

Projet scolaire de développement web. Application de gestion de matériel à louer : catalogue, réservations et suivi d'usage.

**Groupe X** : Eleana Baptista, Adam Bruneau, Elisa Seillier

## Stack
- Back : Node.js, Express, MongoDB (Mongoose), authentification JWT
- Front : React (Vite)

## Installation

Prérequis : Node.js. La base MongoDB (Atlas) est déjà configurée : ses identifiants sont dans le fichier `.env` du Backend, envoyé séparément au professeur (il n'est pas dans le dépôt pour des raisons de sécurité).

**Back** (`Backend/`)
1. `npm install`
2. Placer le fichier `.env` fourni dans le dossier `Backend/` (il contient `PORT`, `MONGO_URI` et `JWT_SECRET`)
3. `npm run images` : télécharge les photos du matériel dans `frontend/public/images/materiel/` (facultatif, ignore les photos déjà présentes)
4. `npm run dev` : lance l'API sur `http://localhost:5000`

**Front** (`frontend/`)
1. `npm install`
2. Le fichier `.env` est déjà présent dans le dépôt (`VITE_API_URL=http://localhost:5000/api`), rien à faire
3. `npm run dev`

## Documentation
- [API REST](docs/api.md)
- [Modèle de données](docs/modele_donnees)

---

# Consignes du projet

Thème choisi : location de matériel.

## Objectif du projet

Créer une application permettant de gérer du matériel, des réservations et des suivis d’usage.
- Les utilisateurs consultent le catalogue et réservent du matériel.
- Les administrateurs gèrent le catalogue et les opérations.

## Technique et générale

### API
- doit suivre une logique RESTful claire et cohérente.
- minimum trois entités ( hors User et tables de relations )

### Sécurité
- deux rôles minimum ( User et Admin ou équivalent )
- les droits doivent être réellement appliqués
    Un utilisateur n’accède qu’à ses propres données ou aux éléments publics et un administrateur possède des actions supplémentaires.

Pas de fuite de données, et pas de possibilité de modifier des données qui ne nous appartiennent pas.

### Front ( React )
- minimum en composant générique, réutilisable ( composant de tableaux, gestion de liste, form builder, modale de confirmation, pagination ou recherche )
- interface adaptée au rôle (actions réservées aux administrateurs)


## Charte graphique

Couleurs principales : vert, turquoise et pomme

Teintes de texte pour changer du noir :
#1E3535,
#22351E,
#272817,
#222222

Teintes à privilégier pour l’ajout de couleur :
#0A881F ( couleur du logo ),
#3CB99A,
#2ECACA,
#40A250,
#B7EA00

Polices d’écriture :
- Questrial, regular 400 par Joe Prince, Laura Meseguer
- Lexend Zetta, regular 400 par Bonnie Shaver-Troup, Thomas Jockin, Santiago Orozco, Héctor Gómez, Superunion (logo)
