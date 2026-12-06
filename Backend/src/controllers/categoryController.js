import Category from '../models/Category.js';
import Equipment from '../models/Equipment.js';
import { handleError, pick } from '../utils/helpers.js';

const FIELDS = ['nom', 'description'];

export async function getCategories(req, res) {
    try {
        res.json(await Category.find().sort("nom"));
    } catch (err) { handleError(res, err); }
}

export async function getCategory(req, res) {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
        res.json(category);
    } catch (err) { handleError(res, err); }
}

export async function createCategory(req, res) {
    try {
        const category = await Category.create(pick(req.body, FIELDS));
        res.status(201).json(category);
    } catch (err) { handleError(res, err); }
}

export async function updateCategory(req, res) {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true });
        if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
        res.json(category);
    } catch (err) { handleError(res, err); }
}

export async function deleteCategory(req, res) {
    try {
        if (await Equipment.exists({ categorie: req.params.id })) {
            return res.status(409).json({ message: 'Impossible de supprimer la catégorie car elle est utilisée par un équipement' });
        }
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
        res.status(204).send();
    } catch (err) { handleError(res, err); }
}
