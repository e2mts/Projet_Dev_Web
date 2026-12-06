export function handleError(res, err) {
    if (err.name === "CastError") return res.status(404).json({message:"Introuvable"});
    if (err.name === "ValidationError") return res.status(400).json({message:err.message});
    if (err.code === 11000) return res.status(409).json({message:"Valeur déjà utilisé"});
    console.error(err);
    res.status(500).json({message:"Erreur serveur"});
}
export const pick=(obj, keys)=>Object.fromEntries(keys.filter((k)=>obj[k] !== undefined).map((k)=>[k, obj[k]]));
export const escapeRegex=(s)=>s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");