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
  { nom: "Drones", description: "Drones de prise de vue aérienne et accessoires" },
  { nom: "Vidéo et projection", description: "Vidéoprojecteurs, écrans, moniteurs et streaming" },
  { nom: "Optiques et photo", description: "Objectifs, flashs et accessoires photo" },
  { nom: "Supports et accessoires", description: "Trépieds, stabilisateurs, batteries et câbles" },
  { nom: "Scène et événementiel", description: "Matériel de scène, DJ et ambiance" },
];

const EQUIPMENTS = [
  { nom: "Canon R6", categorie: "Caméras", marque: "Canon", modele: "R6", annee: 2021, description: "Hybride plein format" },
  { nom: "Sony A7 III", categorie: "Caméras", marque: "Sony", modele: "A7 III", annee: 2019, description: "Hybride plein format polyvalent" },
  { nom: "Micro Rode NT1", categorie: "Audio", marque: "Rode", modele: "NT1", annee: 2020, description: "Micro studio à condensateur" },
  { nom: "Enceinte JBL EON", categorie: "Audio", marque: "JBL", modele: "EON 715", annee: 2018, description: "Enceinte amplifiée 15 pouces" },
  { nom: "Panneau LED Godox", categorie: "Éclairage", marque: "Godox", modele: "SL60W", annee: 2022, description: "Projecteur LED 60 W" },
  { nom: "MacBook Pro 14", categorie: "Informatique", marque: "Apple", modele: "MacBook Pro 14", annee: 2023, description: "Portable de montage" },
  { nom: "Zoom H6", categorie: "Audio", marque: "Zoom", modele: "H6", annee: 2017, description: "Enregistreur audio portable", statut: "maintenance" },
  // --- Caméras ---
  { nom: "Canon R5", categorie: "Caméras", marque: "Canon", modele: "R5", annee: 2020, description: "Hybride plein format 45 Mpx, vidéo 8K" },
  { nom: "Sony A7S III", categorie: "Caméras", marque: "Sony", modele: "A7S III", annee: 2020, description: "Hybride plein format spécialisé vidéo basse lumière" },
  { nom: "Sony FX3", categorie: "Caméras", marque: "Sony", modele: "FX3", annee: 2021, description: "Caméra cinéma compacte plein format" },
  { nom: "Panasonic Lumix GH6", categorie: "Caméras", marque: "Panasonic", modele: "GH6", annee: 2022, description: "Hybride micro 4/3 orienté vidéo" },
  { nom: "Blackmagic Pocket Cinema 6K", categorie: "Caméras", marque: "Blackmagic", modele: "Pocket Cinema Camera 6K", annee: 2019, description: "Caméra cinéma compacte, BRAW" },
  { nom: "GoPro Hero 12", categorie: "Caméras", marque: "GoPro", modele: "Hero 12 Black", annee: 2023, description: "Caméra d'action 5,3K étanche" },
  { nom: "DJI Osmo Action 4", categorie: "Caméras", marque: "DJI", modele: "Osmo Action 4", annee: 2023, description: "Caméra d'action avec grand capteur" },
  { nom: "Nikon Z6 II", categorie: "Caméras", marque: "Nikon", modele: "Z6 II", annee: 2020, description: "Hybride plein format polyvalent" },
  { nom: "Fujifilm X-T5", categorie: "Caméras", marque: "Fujifilm", modele: "X-T5", annee: 2022, description: "Hybride APS-C 40 Mpx" },
  { nom: "Insta360 X3", categorie: "Caméras", marque: "Insta360", modele: "X3", annee: 2022, description: "Caméra 360° 5,7K" },
  // --- Audio ---
  { nom: "Micro Shure SM7B", categorie: "Audio", marque: "Shure", modele: "SM7B", annee: 2018, description: "Micro dynamique voix et podcast" },
  { nom: "Micro Sennheiser MKH 416", categorie: "Audio", marque: "Sennheiser", modele: "MKH 416", annee: 2016, description: "Micro canon de tournage" },
  { nom: "Micro Rode VideoMic Pro+", categorie: "Audio", marque: "Rode", modele: "VideoMic Pro+", annee: 2019, description: "Micro sur caméra" },
  { nom: "Micro-cravate Sennheiser EW 112P G4", categorie: "Audio", marque: "Sennheiser", modele: "EW 112P G4", annee: 2018, description: "Kit micro-cravate sans fil" },
  { nom: "Rode Wireless GO II", categorie: "Audio", marque: "Rode", modele: "Wireless GO II", annee: 2021, description: "Système sans fil double canal compact" },
  { nom: "Table de mixage Yamaha MG12XU", categorie: "Audio", marque: "Yamaha", modele: "MG12XU", annee: 2019, description: "Console analogique 12 entrées avec effets" },
  { nom: "Table de mixage Behringer X32 Compact", categorie: "Audio", marque: "Behringer", modele: "X32 Compact", annee: 2017, description: "Console numérique 32 canaux" },
  { nom: "Enceinte Yamaha DBR12", categorie: "Audio", marque: "Yamaha", modele: "DBR12", annee: 2020, description: "Enceinte amplifiée 12 pouces" },
  { nom: "Caisson de basses LD Systems Dave 15", categorie: "Audio", marque: "LD Systems", modele: "Dave 15 G4X", annee: 2020, description: "Système sono actif avec caisson" },
  { nom: "Casque Sony MDR-7506", categorie: "Audio", marque: "Sony", modele: "MDR-7506", annee: 2015, description: "Casque de monitoring studio" },
  { nom: "Interface audio Focusrite Scarlett 2i2", categorie: "Audio", marque: "Focusrite", modele: "Scarlett 2i2 4e gen", annee: 2023, description: "Interface audio USB 2 entrées" },
  // --- Éclairage ---
  { nom: "Projecteur LED Aputure 300D II", categorie: "Éclairage", marque: "Aputure", modele: "LS 300D II", annee: 2019, description: "Torche LED lumière du jour 300 W" },
  { nom: "Panneau LED Aputure MC", categorie: "Éclairage", marque: "Aputure", modele: "MC", annee: 2020, description: "Mini panneau LED RGBWW de poche" },
  { nom: "Softbox Godox 120 cm", categorie: "Éclairage", marque: "Godox", modele: "SB-GUBW120", annee: 2020, description: "Softbox parabolique avec grille" },
  { nom: "Tube LED Nanlite PavoTube II", categorie: "Éclairage", marque: "Nanlite", modele: "PavoTube II 15C", annee: 2021, description: "Tube LED RGB 60 cm" },
  { nom: "Flash studio Godox AD600 Pro", categorie: "Éclairage", marque: "Godox", modele: "AD600 Pro", annee: 2018, description: "Flash cobra nomade 600 Ws" },
  { nom: "Kit 2 projecteurs LED Neewer", categorie: "Éclairage", marque: "Neewer", modele: "NL660", annee: 2021, description: "Kit de deux panneaux LED bicolores" },
  { nom: "Réflecteur 5 en 1 Manfrotto", categorie: "Éclairage", marque: "Manfrotto", modele: "Reflecteur 5 en 1 107 cm", annee: 2019, description: "Réflecteur pliable pour portrait" },
  { nom: "Lumière annulaire Neewer 18 pouces", categorie: "Éclairage", marque: "Neewer", modele: "Ring Light 18", annee: 2020, description: "Ring light pour portrait et beauté" },
  // --- Informatique ---
  { nom: "MacBook Air M2", categorie: "Informatique", marque: "Apple", modele: "MacBook Air M2", annee: 2022, description: "Portable léger bureautique et montage léger" },
  { nom: "Dell XPS 15", categorie: "Informatique", marque: "Dell", modele: "XPS 15 9530", annee: 2023, description: "Portable Windows pour création" },
  { nom: "Lenovo ThinkPad T14", categorie: "Informatique", marque: "Lenovo", modele: "ThinkPad T14 Gen 4", annee: 2023, description: "Portable professionnel robuste" },
  { nom: "iPad Pro 12,9 pouces", categorie: "Informatique", marque: "Apple", modele: "iPad Pro 12.9 M2", annee: 2022, description: "Tablette avec stylet compatible" },
  { nom: "Tablette graphique Wacom Cintiq 16", categorie: "Informatique", marque: "Wacom", modele: "Cintiq 16", annee: 2021, description: "Écran graphique pour dessin et retouche" },
  { nom: "Disque SSD Samsung T7 2 To", categorie: "Informatique", marque: "Samsung", modele: "T7 Portable 2 To", annee: 2022, description: "SSD externe USB-C pour rushes" },
  { nom: "Écran Dell UltraSharp U2723QE", categorie: "Informatique", marque: "Dell", modele: "U2723QE", annee: 2022, description: "Moniteur 27 pouces 4K calibré" },
  // --- Drones ---
  { nom: "DJI Mavic 3 Pro", categorie: "Drones", marque: "DJI", modele: "Mavic 3 Pro", annee: 2023, description: "Drone triple caméra Hasselblad" },
  { nom: "DJI Air 3", categorie: "Drones", marque: "DJI", modele: "Air 3", annee: 2023, description: "Drone double caméra compact" },
  { nom: "DJI Mini 4 Pro", categorie: "Drones", marque: "DJI", modele: "Mini 4 Pro", annee: 2023, description: "Drone de moins de 250 g" },
  { nom: "DJI Avata 2", categorie: "Drones", marque: "DJI", modele: "Avata 2", annee: 2024, description: "Drone FPV immersif" },
  { nom: "Batterie DJI Intelligent Flight", categorie: "Drones", marque: "DJI", modele: "Intelligent Flight Battery Mavic 3", annee: 2022, description: "Batterie supplémentaire pour Mavic 3" },
  // --- Vidéo et projection ---
  { nom: "Vidéoprojecteur Epson EB-L200F", categorie: "Vidéo et projection", marque: "Epson", modele: "EB-L200F", annee: 2021, description: "Vidéoprojecteur laser Full HD 4 500 lumens" },
  { nom: "Vidéoprojecteur BenQ MW560", categorie: "Vidéo et projection", marque: "BenQ", modele: "MW560", annee: 2019, description: "Vidéoprojecteur WXGA pour salles de réunion" },
  { nom: "Écran de projection 3 m", categorie: "Vidéo et projection", marque: "Celexon", modele: "Expert 300 x 225", annee: 2018, description: "Écran sur trépied 3 mètres" },
  { nom: "Moniteur de contrôle Atomos Ninja V", categorie: "Vidéo et projection", marque: "Atomos", modele: "Ninja V", annee: 2019, description: "Moniteur-enregistreur 5 pouces 4K" },
  { nom: "Mélangeur vidéo Blackmagic ATEM Mini Pro", categorie: "Vidéo et projection", marque: "Blackmagic", modele: "ATEM Mini Pro", annee: 2020, description: "Régie vidéo pour streaming 4 entrées HDMI" },
  { nom: "Téléprompteur Neewer 16 pouces", categorie: "Vidéo et projection", marque: "Neewer", modele: "Teleprompter 16", annee: 2021, description: "Téléprompteur pour caméra ou smartphone" },
  { nom: "Fond vert pliable 1,5 x 2 m", categorie: "Vidéo et projection", marque: "Neewer", modele: "Green Screen 150x200", annee: 2020, description: "Fond vert avec support" },
  // --- Optiques et photo ---
  { nom: "Objectif Canon RF 24-70 mm f/2.8", categorie: "Optiques et photo", marque: "Canon", modele: "RF 24-70mm f/2.8 L IS USM", annee: 2019, description: "Zoom standard professionnel" },
  { nom: "Objectif Sony FE 70-200 mm f/2.8 GM II", categorie: "Optiques et photo", marque: "Sony", modele: "FE 70-200mm f/2.8 GM II", annee: 2021, description: "Télézoom professionnel" },
  { nom: "Objectif Sigma 35 mm f/1.4 Art", categorie: "Optiques et photo", marque: "Sigma", modele: "35mm f/1.4 DG DN Art", annee: 2019, description: "Focale fixe lumineuse monture E" },
  { nom: "Objectif Sony FE 16-35 mm f/2.8 GM", categorie: "Optiques et photo", marque: "Sony", modele: "FE 16-35mm f/2.8 GM", annee: 2017, description: "Ultra grand-angle pour paysage et intérieur" },
  { nom: "Objectif Canon RF 85 mm f/1.2", categorie: "Optiques et photo", marque: "Canon", modele: "RF 85mm f/1.2 L USM", annee: 2019, description: "Portrait à grande ouverture" },
  { nom: "Flash Godox V1", categorie: "Optiques et photo", marque: "Godox", modele: "V1", annee: 2019, description: "Flash cobra à tête ronde" },
  // --- Supports et accessoires ---
  { nom: "Trépied vidéo Manfrotto 504X", categorie: "Supports et accessoires", marque: "Manfrotto", modele: "504X + 645 FTT", annee: 2019, description: "Trépied vidéo à rotule fluide" },
  { nom: "Stabilisateur DJI RS 3 Pro", categorie: "Supports et accessoires", marque: "DJI", modele: "RS 3 Pro", annee: 2022, description: "Gimbal pour caméra jusqu'à 4,5 kg" },
  { nom: "Stabilisateur DJI RS 3 Mini", categorie: "Supports et accessoires", marque: "DJI", modele: "RS 3 Mini", annee: 2022, description: "Gimbal compact pour hybride léger" },
  { nom: "Slider caméra Rhino", categorie: "Supports et accessoires", marque: "Rhino", modele: "Slider EVO 24", annee: 2020, description: "Slider motorisable de 60 cm" },
  { nom: "Perche audio K-Tek", categorie: "Supports et accessoires", marque: "K-Tek", modele: "KEG-100", annee: 2017, description: "Perche en carbone avec suspension" },
  { nom: "Batterie V-Mount Core SWX", categorie: "Supports et accessoires", marque: "Core SWX", modele: "Hypercore Neo 98", annee: 2020, description: "Batterie V-Mount 98 Wh" },
  { nom: "Cage SmallRig pour Sony A7", categorie: "Supports et accessoires", marque: "SmallRig", modele: "Cage A7 IV", annee: 2022, description: "Cage de caméra avec poignée" },
  { nom: "Pied de studio Manfrotto 420CSU", categorie: "Supports et accessoires", marque: "Manfrotto", modele: "Pied de studio 420CSU", annee: 2019, description: "Pied de lumière haut de gamme" },
  // --- Scène et événementiel ---
  { nom: "Table de mixage DJ Pioneer DDJ-FLX4", categorie: "Scène et événementiel", marque: "Pioneer DJ", modele: "DDJ-FLX4", annee: 2022, description: "Contrôleur DJ 2 voies" },
  { nom: "Platines CDJ Pioneer CDJ-3000", categorie: "Scène et événementiel", marque: "Pioneer DJ", modele: "CDJ-3000", annee: 2020, description: "Lecteur multimédia professionnel" },
  { nom: "Machine à fumée Chauvet Hurricane 1800", categorie: "Scène et événementiel", marque: "Chauvet", modele: "Hurricane 1800 Flex", annee: 2018, description: "Machine à fumée 1 800 W" },
  { nom: "Lyre LED Chauvet Intimidator Spot", categorie: "Scène et événementiel", marque: "Chauvet", modele: "Intimidator Spot 360X", annee: 2019, description: "Lyre spot LED motorisée" },
  { nom: "Barre LED Chauvet COLORband PiX", categorie: "Scène et événementiel", marque: "Chauvet", modele: "COLORband PiX", annee: 2019, description: "Barre LED RGB pour ambiance" },
  { nom: "Estrade modulable 2 x 1 m", categorie: "Scène et événementiel", marque: "Nivtec", modele: "Podium 200 x 100", annee: 2018, description: "Praticable de scène réglable en hauteur" },
  { nom: "Pupitre de conférence", categorie: "Scène et événementiel", marque: "Nivtec", modele: "Pupitre Pro", annee: 2019, description: "Pupitre pour conférences et discours" },
  { nom: "Kit sono portable Bose S1 Pro", categorie: "Scène et événementiel", marque: "Bose", modele: "S1 Pro+", annee: 2021, description: "Enceinte portable sur batterie" },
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
