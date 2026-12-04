import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function register(req, res) {
  const { prenom, nom, mail, mot_de_passe, adresse, ville, code_postal, telephone, role } = req.body;
  const hash = await bcrypt.hash(mot_de_passe, 10);
  const user = await User.create({
    prenom, nom, mail, mot_de_passe: hash, adresse, ville, code_postal, telephone, role,
  });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.status(201).json({ token, user });
}

export async function login(req, res) {
  const { mail, mot_de_passe } = req.body;
  const user = await User.findOne({ mail });
  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable" });
  }
  const ok = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
  if (!ok) {
    return res.status(401).json({ message: "Mot de passe incorrect" });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user });
}

export function me(req, res) {
  res.json(req.user);
}