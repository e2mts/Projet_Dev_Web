import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    utilisateur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    equipement: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true },
    date_deb: { type: Date, required: true },
    date_fin: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return value > this.date_deb;
        },
        message: "date_fin doit être après date_deb",
      },
    },
    statut: {
      type: String,
      enum: ["en_attente", "confirmee", "terminee", "annulee"],
      default: "en_attente",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Reservation", reservationSchema);