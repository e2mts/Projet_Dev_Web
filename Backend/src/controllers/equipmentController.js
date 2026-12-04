import Equipement from "../models/Equipement.js";
import Reservation from "../models/Reservation.js";
import { handleError, pick, escapeRegex } from "../utils/helpers.js";

const FIELDS = ["nom", "categorie", "marque", "modele", "annee", "description", "statut"];

export async function getEquipements(req, res) {
    try {
        const { search, categorie, statut } = req.query;
        const page=Math.max(parseInt(req.query.page) || 1, 1);
        const limit=Math.max(parseInt(req.query.limit) || 10, 1);

        const filter = {};
        if ( categorie ) filter.categorie = categorie;
        if ( statut ) filter.statut = statut;
        if ( search ) {
            const regex = new RegExp(escapeRegex(search), "i");
            filter.$or = [{ nom: regex }, { marque: regex }, { modele: regex }];
        }

        const [data, total] = await Promise.all([
            Equipement.find(filter)
                .populate("categorie", "nom")
                .sort("nom")
                .skip((page - 1) * limit)
                .limit(limit),
            Equipement.countDocuments(filter),
        ]);
        
        res.json({ data, page, limit, total , pages: Math.ceil(total / limit)});
    } catch (error) {
        handleError(res, error);
    }
}

export async function getEquipement(req, res) {
    try {
        const equipement = await Equipement.findById(req.params.id).populate("categorie", "nom");
        if (!equipement) {
            return res.status(404).json({ message: "Équipement non trouvé" });
        }
        res.json(equipement);
    } catch (error) {
        handleError(res, error);
    }
}

export async function createEquipment(req, res) {
    try {
        const equipment=await Equipment.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {new:true, runvalidators: true});
        if (!equipment) return res.status(404).json({message:"Matériel introuvable"});
        res.json(equipment);
    } catch (err) {handleError(res, err); }
}

export async function updateEquipment(req, res) {
  try {
    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true }
    );
    if (!equipment) return res.status(404).json({ message: " Matériel introuvable " });
    res.json(equipment);
  } catch (err) { handleError(res, err); }
}

export async function deleteEquipment(req, res) {
  try {
    const active = await Reservation.exists({
      equipement: req.params.id,
      statut: { $in: [" en_attente ", " confirmee "] },
    });
    if (active) return res.status(409).json({ message: " Des réservations sont en cours " });

    const equipment = await Equipment.findByIdAndDelete(req.params.id);
    if (!equipment) return res.status(404).json({ message: " Matériel introuvable " });
    res.status(204).send();
  } catch (err) { handleError(res, err); }
}
