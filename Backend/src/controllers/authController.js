import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
export async function register(req, res) {
  const { prenom, nom, mail, mot_de_passe, adresse, ville, code_postal, telephone } = req.body;
  const hash = await bcrypt.hash(mot_de_passe, 10);
  const user = await User.create({
    prenom, nom, mail, mot_de_passe: hash, adresse, ville, code_postal, telephone,
  });
  const { mot_de_passe: _, ...safeUser } = user.toObject();
  res.status(201).json({ token: signToken(user._id), user: safeUser });
}
export async function login(req, res) {
  const { mail, mot_de_passe } = req.body;
  const user = await User.findOne({ mail: mail.toLowerCase() }).select("+mot_de_passe");
  const ok = user && (await bcrypt.compare(mot_de_passe, user.mot_de_passe));
  if (!ok) return res.status(401).json({ message: "Identifiants incorrects" });
  const { mot_de_passe: _, ...safeUser } = user.toObject();
  res.json({ token: signToken(user._id), user: safeUser });
}
export function me(req, res) {
  res.json(req.user);
}