import Reservation from "../models/Reservation.js";
import Equipment from "../models/Equipment.js";
import { handleError } from "../utils/helpers.js";

const STATUTS = ["en_attente", "confirmee", "terminee", "annulee"];
const ACTIVES = ["en_attente", "confirmee"];

const isAdmin = (user) => user.role === "admin";

// user : ses réservations seulement / admin : toutes
export async function getReservations(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = {};
    if (!isAdmin(req.user)) filter.utilisateur = req.user._id;
    else if (req.query.utilisateur) filter.utilisateur = req.query.utilisateur;
    if (req.query.statut) filter.statut = req.query.statut;
    if (req.query.equipement) filter.equipement = req.query.equipement;

    const [data, total] = await Promise.all([
      Reservation.find(filter)
        .populate("equipement", "nom marque modele")
        .populate("utilisateur", "prenom nom mail")
        .sort("-date_deb")
        .skip((page - 1) * limit)
        .limit(limit),
      Reservation.countDocuments(filter),
    ]);

    res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    handleError(res, err);
  }
}

// Propriétaire ou admin
export async function getReservation(req, res) {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate("equipement", "nom marque modele")
      .populate("utilisateur", "prenom nom mail");
    if (!reservation) return res.status(404).json({ message: "Réservation introuvable" });

    const ownerId = reservation.utilisateur?._id?.toString();
    if (!isAdmin(req.user) && ownerId !== req.user._id.toString()) {
      return res.status(403).json({ message: "Accès interdit" });
    }
    res.json(reservation);
  } catch (err) {
    handleError(res, err);
  }
}

export async function createReservation(req, res) {
  try {
    const { equipement } = req.body;
    const date_deb = new Date(req.body.date_deb);
    const date_fin = new Date(req.body.date_fin);

    if (!equipement || isNaN(date_deb) || isNaN(date_fin)) {
      return res.status(400).json({ message: "equipement, date_deb et date_fin requis" });
    }
    if (date_fin <= date_deb) {
      return res.status(400).json({ message: "date_fin doit être après date_deb" });
    }
    if (date_deb < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({ message: "date_deb ne peut pas être dans le passé" });
    }

    const equipment = await Equipment.findById(equipement);
    if (!equipment) return res.status(404).json({ message: "Matériel introuvable" });
    if (equipment.statut === "maintenance") {
      return res.status(409).json({ message: "Matériel en maintenance" });
    }

    // Chevauchement avec une réservation active du même matériel
    const conflit = await Reservation.exists({
      equipement,
      statut: { $in: ACTIVES },
      date_deb: { $lt: date_fin },
      date_fin: { $gt: date_deb },
    });
    if (conflit) {
      return res.status(409).json({ message: "Matériel déjà réservé sur ces dates" });
    }

    // utilisateur et statut ne viennent jamais du body
    const reservation = await Reservation.create({
      utilisateur: req.user._id,
      equipement,
      date_deb,
      date_fin,
      statut: "en_attente",
    });
    res.status(201).json(reservation);
  } catch (err) {
    handleError(res, err);
  }
}

// user : annuler la sienne / admin : changer le statut
export async function updateReservation(req, res) {
  try {
    const { statut } = req.body;
    if (!STATUTS.includes(statut)) {
      return res.status(400).json({ message: "Statut invalide" });
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Réservation introuvable" });

    if (!isAdmin(req.user)) {
      if (reservation.utilisateur.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Accès interdit" });
      }
      if (statut !== "annulee") {
        return res.status(403).json({ message: "Vous pouvez seulement annuler" });
      }
      if (!ACTIVES.includes(reservation.statut)) {
        return res.status(409).json({ message: "Réservation non annulable" });
      }
    }

    reservation.statut = statut;
    await reservation.save();
    res.json(reservation);
  } catch (err) {
    handleError(res, err);
  }
}
