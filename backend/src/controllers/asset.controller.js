import mongoose from 'mongoose';
import Asset from '../models/Asset.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { assetClass } = req.query;
  const filter = { user: req.userId, ...(assetClass && assetClass !== 'All' && { assetClass }) };
  const items = await Asset.find(filter).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const byClass = await Asset.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: '$assetClass',
        total: { $sum: '$currentValue' },
        count: { $sum: 1 },
        totalGrams: { $sum: { $ifNull: ['$weightGrams', 0] } },
      },
    },
    { $sort: { total: -1 } },
  ]);

  const totalValue = byClass.reduce((acc, r) => acc + r.total, 0);
  const count = byClass.reduce((acc, r) => acc + r.count, 0);

  res.json({
    totalValue,
    count,
    topClass: byClass[0] ? { name: byClass[0]._id, total: byClass[0].total } : null,
    breakdown: byClass.map((r) => ({
      assetClass: r._id,
      total: r.total,
      count: r.count,
      totalGrams: +(r.totalGrams || 0).toFixed(3),
      percent: totalValue > 0 ? Math.round((r.total / totalValue) * 100) : 0,
    })),
  });
});

export const create = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const currentValue = Number(req.body.currentValue);
  if (!name) return res.status(400).json({ message: 'Asset name is required' });
  if (Number.isNaN(currentValue) || currentValue < 0) {
    return res.status(400).json({ message: 'Valid current value is required' });
  }
  const weightGrams = req.body.weightGrams !== undefined ? Math.max(0, Number(req.body.weightGrams) || 0) : 0;
  const asset = await Asset.create({
    user: req.userId,
    name,
    assetClass: req.body.assetClass?.trim() || 'Savings Account Balance',
    currentValue,
    weightGrams,
    description: req.body.description?.trim() || '',
  });
  res.status(201).json(asset);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.name === 'string') payload.name = payload.name.trim();
  if (typeof payload.assetClass === 'string') payload.assetClass = payload.assetClass.trim();
  if (typeof payload.description === 'string') payload.description = payload.description.trim();
  if (payload.currentValue !== undefined) payload.currentValue = Number(payload.currentValue);
  if (payload.weightGrams !== undefined) payload.weightGrams = Math.max(0, Number(payload.weightGrams) || 0);

  const asset = await Asset.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!asset) return res.status(404).json({ message: 'Asset not found' });
  res.json(asset);
});

export const remove = asyncHandler(async (req, res) => {
  await Asset.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
