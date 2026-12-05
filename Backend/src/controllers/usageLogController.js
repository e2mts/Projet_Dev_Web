import UsageLog from "../models/UsageLog.js";
import Reservation from "../models/Reservation.js";
import Equipment from "../models/Equipment.js";
import { handleError } from "../utils/helpers.js";

const ACTIONS = ["sortie", "retour", "panne", "maintenance"];

// Effet de chaque action sur le statut du matériel
const STATUT_MATERIEL = {
  sortie: "loue",
  retour: "disponible",
  panne: "maintenance",
  maintenance: "maintenance",
};

// user : ses logs seulement / admin : tous
export async function getUsageLogs(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = {};
    if (req.user.role !== "admin") filter.utilisateur = req.user._id;
    else if (req.query.utilisateur) filter.utilisateur = req.query.utilisateur;
    if (req.query.equipement) filter.equipement = req.query.equipement;
    if (req.query.action) filter.action = req.query.action;

    const [data, total] = await Promise.all([
      UsageLog.find(filter)
        .populate("equipement", "nom marque modele")
        .populate("utilisateur", "prenom nom mail")
        .sort("-date")
        .skip((page - 1) * limit)
        .limit(limit),
      UsageLog.countDocuments(filter),
    ]);

    res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    handleError(res, err);
  }
}

// Admin : enregistrer une sortie, un retour, une panne ou une maintenance.
// Le matériel et l'utilisateur sont déduits de la réservation (jamais du body),
// ce qui garantit des données cohérentes.
export async function createUsageLog(req, res) {
  try {
    const { reservation: reservationId, action, note } = req.body;

    if (!reservationId || !ACTIONS.includes(action)) {
      return res.status(400).json({
        message: `reservation et action (${ACTIONS.join(", ")}) requis`,
      });
    }

    let date = new Date();
    if (req.body.date) {
      date = new Date(req.body.date);
      if (isNaN(date)) return res.status(400).json({ message: "Date invalide" });
    }

    const reservation = await Reservation.findById(reservationId);
    if (!reservation) return res.status(404).json({ message: "Réservation introuvable" });

    if (reservation.statut === "annulee") {
      return res.status(409).json({ message: "Réservation annulée" });
    }

    const log = await UsageLog.create({
      equipement: reservation.equipement,
      utilisateur: reservation.utilisateur,
      reservation: reservation._id,
      date,
      action,
      note,
    });

    // Mise à jour du statut du matériel
    await Equipment.findByIdAndUpdate(reservation.equipement, {
      statut: STATUT_MATERIEL[action],
    });

    // Un retour termine la réservation
    if (action === "retour" && reservation.statut !== "terminee") {
      reservation.statut = "terminee";
      await reservation.save();
    }

    res.status(201).json(log);
  } catch (err) {
    handleError(res, err);
  }
}
