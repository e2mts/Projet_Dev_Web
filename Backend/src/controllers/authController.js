import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
export async function register(req, res) {
  try {
    const { prenom, nom, mail, mot_de_passe, adresse, ville, code_postal, telephone } = req.body;
    if (!mot_de_passe || mot_de_passe.length < 8) {
      return res.status(400).json({ message: "Mot de passe de 8 caractères minimum" });
    }
    const hash = await bcrypt.hash(mot_de_passe, 10);
    const user = await User.create({
      prenom, nom, mail, mot_de_passe: hash, adresse, ville, code_postal, telephone,
    });
    const { mot_de_passe: _, ...safeUser } = user.toObject();
    res.status(201).json({ token: signToken(user._id), user: safeUser });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Ce mail est déjà utilisé" });
    if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Erreur serveur" });
  }
}
export async function login(req, res) {
  try {
    const { mail, mot_de_passe } = req.body;
    if (!mail || !mot_de_passe) {
      return res.status(400).json({ message: "Mail et mot de passe requis" });
    }
    const user = await User.findOne({ mail: mail.toLowerCase() }).select("+mot_de_passe");
    const ok = user && (await bcrypt.compare(mot_de_passe, user.mot_de_passe));
    if (!ok) return res.status(401).json({ message: "Identifiants incorrects" });
    const { mot_de_passe: _, ...safeUser } = user.toObject();
    res.json({ token: signToken(user._id), user: safeUser });
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
}
export function me(req, res) {
  res.json(req.user);
}