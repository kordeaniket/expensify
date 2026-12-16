import MasterOption from '../models/MasterOption.js';
import asyncHandler from '../utils/asyncHandler.js';
import { seedDefaultMastersForUser } from '../utils/seedMasters.js';

export const seedDefaults = asyncHandler(async (req, res) => {
  const result = await seedDefaultMastersForUser(req.userId);
  res.json({ success: true, ...result });
});

export const list = asyncHandler(async (req, res) => {
  const { group } = req.query;
  const filter = { user: req.userId, ...(group && { group }) };
  const items = await MasterOption.find(filter).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const create = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const group = req.body.group;
  if (!name || !group) return res.status(400).json({ message: 'Name and group are required' });

  const doc = await MasterOption.create({
    user: req.userId,
    group,
    name,
    color: req.body.color || '#F2B93B',
  });
  res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.name === 'string') payload.name = payload.name.trim();
  const doc = await MasterOption.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!doc) return res.status(404).json({ message: 'Master option not found' });
  res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
  await MasterOption.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
