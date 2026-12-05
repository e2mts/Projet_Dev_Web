import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Reservation from "../models/Reservation.js";
import { handleError, pick, escapeRegex } from "../utils/helpers.js";

const isAdmin = (user) => user.role === "admin";
const isSelf = (user, id) => user._id.toString() === id;

// Champs qu'un utilisateur peut modifier sur son propre profil
const PROFILE_FIELDS = ["prenom", "nom", "mail", "telephone", "adresse", "ville", "code_postal"];

// Admin : liste des utilisateurs (recherche + pagination)
export async function getUsers(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      const regex = new RegExp(escapeRegex(req.query.search), "i");
      filter.$or = [{ prenom: regex }, { nom: regex }, { mail: regex }];
    }

    const [data, total] = await Promise.all([
      User.find(filter)
        .sort("nom")
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({ data, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    handleError(res, err);
  }
}

// Soi-même ou admin
export async function getUser(req, res) {
  try {
    if (!isAdmin(req.user) && !isSelf(req.user, req.params.id)) {
      return res.status(403).json({ message: "Accès interdit" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
    res.json(user);
  } catch (err) {
    handleError(res, err);
  }
}

// Soi-même ou admin. Seul un admin peut changer un rôle.
export async function updateUser(req, res) {
  try {
    if (!isAdmin(req.user) && !isSelf(req.user, req.params.id)) {
      return res.status(403).json({ message: "Accès interdit" });
    }

    const user = await User.findById(req.params.id).select("+mot_de_passe");
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

    user.set(pick(req.body, PROFILE_FIELDS));

    if (req.body.role !== undefined) {
      if (!isAdmin(req.user)) {
        return res.status(403).json({ message: "Seul un admin peut changer le rôle" });
      }
      if (isSelf(req.user, req.params.id) && req.body.role !== "admin") {
        return res.status(400).json({ message: "Vous ne pouvez pas retirer votre propre rôle admin" });
      }
      user.role = req.body.role;
    }

    if (req.body.mot_de_passe !== undefined) {
      if (typeof req.body.mot_de_passe !== "string" || req.body.mot_de_passe.length < 8) {
        return res.status(400).json({ message: "Mot de passe de 8 caractères minimum" });
      }
      user.mot_de_passe = await bcrypt.hash(req.body.mot_de_passe, 10);
    }

    await user.save();

    const { mot_de_passe: _, ...safeUser } = user.toObject();
    res.json(safeUser);
  } catch (err) {
    handleError(res, err);
  }
}

// Admin uniquement
export async function deleteUser(req, res) {
  try {
    if (isSelf(req.user, req.params.id)) {
      return res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte" });
    }

    const active = await Reservation.exists({
      utilisateur: req.params.id,
      statut: { $in: ["en_attente", "confirmee"] },
    });
    if (active) {
      return res.status(409).json({ message: "Cet utilisateur a des réservations en cours" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
    res.status(204).send();
  } catch (err) {
    handleError(res, err);
  }
}
