import mongoose from "mongoose";

const usageLogSchema = new mongoose.Schema(
  {
    equipement: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true },
    utilisateur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
    date: { type: Date, required: true, default: Date.now },
    action: {
      type: String,
      enum: ["sortie", "retour", "panne", "maintenance"],
      required: true,
    },
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("UsageLog", usageLogSchema);