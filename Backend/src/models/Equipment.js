import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    categorie: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    marque: { type: String, required: true, trim: true },
    modele: { type: String, required: true, trim: true },
    annee: { type: Number, required: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true, default: "" },
    hasImage: { type: Boolean, default: false },
    statut: {
      type: String,
      enum: ["disponible", "loue", "maintenance"],
      default: "disponible",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Equipment", equipmentSchema);