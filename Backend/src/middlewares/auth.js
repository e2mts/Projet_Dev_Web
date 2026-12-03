import jwt from "jsonwebtoken";
import User from "../models/user.js";

export async function protect(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Non autorisé" });
    }
    try {
        const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET)
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ message: "Utilisateur introuvable" });
        }
        req.user = user;
        next();
    } catch {
        res.status(401).json({ message: "Token invalide" });
    }
}

export function checkRole(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Accès refusé" });
        }
        next();
    };
}