# API REST

Base : `/api` · Données en JSON · Authentification par token JWT (en-tête `Authorization: Bearer <token>`)

Accès : **public** (sans connexion) · **user** (connecté) · **admin**

## Authentification

### POST /api/auth/register
- **Accès** : public
- **Rôle** : créer un compte (le rôle est forcé à `user`)
- **Body** : `prenom`, `nom`, `mail`, `mot_de_passe`, `adresse`, `ville`, `code_postal`, `telephone` (conseillé)
- **Réponses** : 201 créé · 400 données invalides · 409 mail déjà utilisé

### POST /api/auth/login
- **Accès** : public
- **Rôle** : se connecter
- **Body** : `mail`, `mot_de_passe`
- **Réponses** : 200 token JWT · 401 identifiants incorrects

### GET /api/auth/me
- **Accès** : user
- **Rôle** : récupérer mon profil
- **Réponses** : 200 · 401 non connecté

## Utilisateurs

### GET /api/users
- **Accès** : admin
- **Rôle** : lister les utilisateurs
- **Réponses** : 200 · 401 · 403

### GET /api/users/:id
- **Accès** : soi-même ou admin
- **Rôle** : détail d'un utilisateur
- **Réponses** : 200 · 401 · 403 · 404

### PUT /api/users/:id
- **Accès** : soi-même ou admin
- **Rôle** : modifier un profil (seul un admin peut changer `role`)
- **Body** : champs à modifier
- **Réponses** : 200 · 400 · 401 · 403 · 404

### DELETE /api/users/:id
- **Accès** : admin
- **Rôle** : supprimer un utilisateur
- **Réponses** : 204 · 401 · 403 · 404

## Catégories

### GET /api/categories
- **Accès** : public
- **Rôle** : lister les catégories
- **Réponses** : 200

### GET /api/categories/:id
- **Accès** : public
- **Rôle** : détail d'une catégorie
- **Réponses** : 200 · 404

### POST /api/categories
- **Accès** : admin
- **Rôle** : créer une catégorie
- **Body** : `nom`, `description` (facultatif)
- **Réponses** : 201 · 400 · 401 · 403

### PUT /api/categories/:id
- **Accès** : admin
- **Rôle** : modifier une catégorie
- **Réponses** : 200 · 400 · 401 · 403 · 404

### DELETE /api/categories/:id
- **Accès** : admin
- **Rôle** : supprimer une catégorie (refusée si des équipements l'utilisent)
- **Réponses** : 204 · 401 · 403 · 404 · 409

## Équipements

### GET /api/equipments
- **Accès** : public
- **Rôle** : lister le matériel (les produits avec photo d'abord, puis par ordre alphabétique)
- **Query** : `search`, `categorie`, `statut`, `page`, `limit`
- **Réponses** : 200

### GET /api/equipments/:id
- **Accès** : public
- **Rôle** : détail d'un matériel
- **Réponses** : 200 · 404

### POST /api/equipments
- **Accès** : admin
- **Rôle** : ajouter un matériel
- **Body** : `nom`, `categorie`, `marque`, `modele`, `annee`, `statut`, `description` (conseillé), `image` (facultatif)
- **Réponses** : 201 · 400 · 401 · 403

### PUT /api/equipments/:id
- **Accès** : admin
- **Rôle** : modifier un matériel
- **Réponses** : 200 · 400 · 401 · 403 · 404

### DELETE /api/equipments/:id
- **Accès** : admin
- **Rôle** : supprimer un matériel
- **Réponses** : 204 · 401 · 403 · 404

## Réservations

### GET /api/reservations
- **Accès** : user ou admin
- **Rôle** : user : ses réservations seulement · admin : toutes
- **Réponses** : 200 · 401

### GET /api/reservations/:id
- **Accès** : propriétaire ou admin
- **Rôle** : détail d'une réservation
- **Réponses** : 200 · 401 · 403 · 404

### POST /api/reservations
- **Accès** : user
- **Rôle** : réserver un matériel (l'utilisateur vient du token, pas du body)
- **Body** : `equipement`, `date_deb`, `date_fin`
- **Réponses** : 201 · 400 dates invalides · 401 · 404 · 409 matériel déjà réservé sur ces dates

### PATCH /api/reservations/:id
- **Accès** : propriétaire ou admin
- **Rôle** : user : annuler la sienne · admin : changer le `statut`
- **Body** : `statut`
- **Réponses** : 200 · 400 · 401 · 403 · 404

## Suivi d'usage

### GET /api/usage-logs
- **Accès** : user ou admin
- **Rôle** : user : les siens · admin : tous
- **Query** : `equipement`, `page`, `limit`
- **Réponses** : 200 · 401

### POST /api/usage-logs
- **Accès** : admin
- **Rôle** : enregistrer une sortie, un retour, une panne ou une maintenance
- **Body** : `equipement`, `utilisateur`, `reservation`, `action`, `note` (facultatif)
- **Réponses** : 201 · 400 · 401 · 403

## Règles de sécurité
- Le mot de passe est haché et n'est jamais renvoyé par l'API.
- Un user ne lit et ne modifie que ses propres données,
