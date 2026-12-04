import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import categoryRoutes from "./routes/categoryRoutes.js";
import equipmentRoutes from "./routes/equipmentRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({status:"ok"}));
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/equipments", equipmentRoutes);

const PORT= process.env.PORT || 5000;

connectDB()
    .then(() => app.listen(PORT, ()=>console.log("API sur http://localhost:5000 ")))
    .catch((err)=> {console.error(err); process.exit(1);})