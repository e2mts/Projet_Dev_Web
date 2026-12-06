import Equipment from "../models/Equipment.js";
import Reservation from "../models/Reservation.js";
import { handleError, pick, escapeRegex } from "../utils/helpers.js";

const FIELDS = ["nom", "categorie", "marque", "modele", "annee", "description", "statut", "image", "hasImage"];

export async function getEquipments(req, res) {
  try {
    const { search, categorie, statut } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = {};
    if (categorie) filter.categorie = categorie;
    if (statut) filter.statut = statut;
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ nom: regex }, { marque: regex }, { modele: regex }];
    }

    const [data, total] = await Promise.all([
      Equipment.find(filter)
        .populate("categorie", "nom")
        .sort({ hasImage: -1, nom: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Equipment.countDocuments(filter),
    ]);

    res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) { handleError(res, err); }
}

export async function getEquipment(req, res) {
  try {
    const equipment = await Equipment.findById(req.params.id).populate("categorie", "nom");
    if (!equipment) return res.status(404).json({ message: "Matériel introuvable" });
    res.json(equipment);
  } catch (err) { handleError(res, err); }
}

export async function createEquipment(req, res) {
  try {
    const equipment = await Equipment.create(pick(req.body, FIELDS));
    res.status(201).json(equipment);
  } catch (err) { handleError(res, err); }
}

export async function updateEquipment(req, res) {
  try {
    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true }
    );
    if (!equipment) return res.status(404).json({ message: "Matériel introuvable" });
    res.json(equipment);
  } catch (err) { handleError(res, err); }
}

export async function deleteEquipment(req, res) {
  try {
    const active = await Reservation.exists({
      equipement: req.params.id,
      statut: { $in: ["en_attente", "confirmee"] },
    });
    if (active) return res.status(409).json({ message: "Des réservations sont en cours" });

    const equipment = await Equipment.findByIdAndDelete(req.params.id);
    if (!equipment) return res.status(404).json({ message: "Matériel introuvable" });
    res.status(204).send();
  } catch (err) { handleError(res, err); }
}