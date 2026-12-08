import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { type } = req.query;
  const filter = { user: req.userId, ...(type && { type }) };
  const items = await Category.find(filter).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const create = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: 'Category name is required' });
  const category = await Category.create({
    user: req.userId,
    name,
    type: req.body.type || 'expense',
    color: req.body.color || '#F43F5E',
    subcategories: Array.isArray(req.body.subcategories)
      ? req.body.subcategories.map((s) => s.trim()).filter(Boolean)
      : [],
  });
  res.status(201).json(category);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.name === 'string') payload.name = payload.name.trim();
  if (Array.isArray(payload.subcategories)) {
    payload.subcategories = payload.subcategories.map((s) => s.trim()).filter(Boolean);
  }
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json(category);
});

export const remove = asyncHandler(async (req, res) => {
  await Category.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
