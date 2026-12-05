// Script de données de test.
//   npm run seed         -> ajoute les données de test (sans rien supprimer)
//   npm run seed:reset   -> VIDE d'abord toutes les collections, puis ajoute les données
//
// Comptes de test créés (mots de passe de TEST uniquement) :
//   admin : admin@projet.com / AdminProjet123
//   user  : user@projet.com  / UserProjet123

import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Category from "./models/Category.js";
import Equipment from "./models/Equipment.js";
import Reservation from "./models/Reservation.js";
import UsageLog from "./models/UsageLog.js";

const DAY = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * DAY);

const USERS = [
  {
    prenom: "Admin",
    nom: "Projet",
    mail: "admin@projet.com",
    mot_de_passe: "AdminProjet123",
    role: "admin",
    telephone: "0600000001",
    adresse: "1 rue de Paris",
    ville: "Paris",
    code_postal: "75001",
  },
  {
    prenom: "Jean",
    nom: "Dupont",
    mail: "user@projet.com",
    mot_de_passe: "UserProjet123",
    role: "user",
    telephone: "0600000002",
    adresse: "12 avenue de la République",
    ville: "Nanterre",
    code_postal: "92000",
  },
];

const CATEGORIES = [
  { nom: "Caméras", description: "Caméras et appareils photo" },
  { nom: "Audio", description: "Micros, enceintes et tables de mixage" },
  { nom: "Éclairage", description: "Projecteurs et accessoires de lumière" },
  { nom: "Informatique", description: "Ordinateurs portables et accessoires" },
];

const EQUIPMENTS = [
  { nom: "Canon R6", categorie: "Caméras", marque: "Canon", modele: "R6", annee: 2021, description: "Hybride plein format" },
  { nom: "Sony A7 III", categorie: "Caméras", marque: "Sony", modele: "A7 III", annee: 2019, description: "Hybride plein format polyvalent" },
  { nom: "Micro Rode NT1", categorie: "Audio", marque: "Rode", modele: "NT1", annee: 2020, description: "Micro studio à condensateur" },
  { nom: "Enceinte JBL EON", categorie: "Audio", marque: "JBL", modele: "EON 715", annee: 2018, description: "Enceinte amplifiée 15 pouces" },
  { nom: "Panneau LED Godox", categorie: "Éclairage", marque: "Godox", modele: "SL60W", annee: 2022, description: "Projecteur LED 60 W" },
  { nom: "MacBook Pro 14", categorie: "Informatique", marque: "Apple", modele: "MacBook Pro 14", annee: 2023, description: "Portable de montage" },
  { nom: "Zoom H6", categorie: "Audio", marque: "Zoom", modele: "H6", annee: 2017, description: "Enregistreur audio portable", statut: "maintenance" },
];

async function seed() {
  await connectDB();

  if (process.argv.includes("--reset")) {
    await Promise.all([
      UsageLog.deleteMany({}),
      Reservation.deleteMany({}),
      Equipment.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log("Collections vidées");
  }

  // Utilisateurs (créés seulement s'ils n'existent pas)
  const users = {};
  for (const u of USERS) {
    let user = await User.findOne({ mail: u.mail });
    if (!user) {
      user = await User.create({ ...u, mot_de_passe: await bcrypt.hash(u.mot_de_passe, 10) });
      console.log(`Utilisateur créé : ${u.mail} (${u.role})`);
    }
    users[u.role] = user;
  }

  // Catégories
  const categories = {};
  for (const c of CATEGORIES) {
    categories[c.nom] = await Category.findOneAndUpdate({ nom: c.nom }, c, {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    });
  }

  // Matériel
  const equipments = {};
  for (const e of EQUIPMENTS) {
    const data = { ...e, categorie: categories[e.categorie]._id };
    equipments[e.nom] = await Equipment.findOneAndUpdate(
      { nom: e.nom, marque: e.marque, modele: e.modele },
      data,
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
  }

  // Réservations et suivi d'exemple (seulement si la base n'en a aucune)
  if ((await Reservation.countDocuments()) === 0) {
    const r1 = await Reservation.create({
      utilisateur: users.user._id,
      equipement: equipments["Canon R6"]._id,
      date_deb: inDays(2),
      date_fin: inDays(5),
      statut: "confirmee",
    });
    await Reservation.create({
      utilisateur: users.user._id,
      equipement: equipments["Micro Rode NT1"]._id,
      date_deb: inDays(10),
      date_fin: inDays(12),
      statut: "en_attente",
    });
    await UsageLog.create({
      equipement: r1.equipement,
      utilisateur: r1.utilisateur,
      reservation: r1._id,
      action: "maintenance",
      note: "Nettoyage du capteur avant location",
    });
    console.log("Réservations et suivi d'exemple créés");
  }

  console.log("Seed terminé");
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
