import { Router } from "express";
import {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
} from "../controllers/reservationController.js";
import { protect } from "../middlewares/auth.js";

const router = Router();

router.use(protect); // toutes les routes exigent d'être connecté

router.get("/", getReservations);
router.get("/:id", getReservation);
router.post("/", createReservation);
router.patch("/:id", updateReservation);

export default router;
