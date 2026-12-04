import { Router } from "express";
import {
  getCategories, getCategory, createCategory, updateCategory, deleteCategory,
} from " ../controllers/categoryController.js ";
import { protect, checkRole } from " ../middlewares/auth.js ";

const router = Router();

router.get("/" , getCategories);
router.get("/:id ", getCategory);
router.post("/" , protect, checkRole(" admin "), createCategory);
router.put("/:id ", protect, checkRole(" admin "), updateCategory);
router.delete("/:id ", protect, checkRole(" admin "), deleteCategory);

export default router;