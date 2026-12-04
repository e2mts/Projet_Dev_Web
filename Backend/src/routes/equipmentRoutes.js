import { Router } from "express";
import {
  getEquipments, getEquipment, createEquipment, updateEquipment, deleteEquipment,
} from " ../controllers/equipmentController.js ";
import { protect, checkRole } from " ../middlewares/auth.js ";

const router = Router();

router.get(" /" , getEquipments);
router.get(" /:id ", getEquipment);
router.post(" /" , protect, checkRole("admin"), createEquipment);
router.put(" /:id ", protect, checkRole("admin"), updateEquipment);
router.delete(" /:id ", protect, checkRole("admin"), deleteEquipment);

export default router;