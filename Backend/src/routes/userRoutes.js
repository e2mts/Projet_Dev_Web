import { Router } from "express";
import {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import { protect, checkRole } from "../middlewares/auth.js";

const router = Router();

router.use(protect);

router.get("/", checkRole("admin"), getUsers);
router.get("/:id", getUser); // soi-même ou admin (vérifié dans le contrôleur)
router.put("/:id", updateUser); // soi-même ou admin (vérifié dans le contrôleur)
router.delete("/:id", checkRole("admin"), deleteUser);

export default router;
