import AssetClass from '../models/AssetClass.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const items = await AssetClass.find({ user: req.userId }).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const create = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: 'Asset class name is required' });
  const doc = await AssetClass.create({
    user: req.userId,
    name,
    color: req.body.color || '#16C5D8',
  });
  res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.name === 'string') payload.name = payload.name.trim();
  const doc = await AssetClass.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!doc) return res.status(404).json({ message: 'Asset class not found' });
  res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
  await AssetClass.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
