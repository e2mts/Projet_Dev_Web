import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function register(req, res) {
  const user = await User.create(req.body);
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user });
}

export async function login(req, res) {
  const { mail, mot_de_passe } = req.body;
  const user = await User.findOne({ mail });
  if (user.mot_de_passe != mot_de_passe) {
    return res.json({ message: "Mot de passe incorrect" });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user });
}

export function me(req, res) {
  res.json(req.user);
}