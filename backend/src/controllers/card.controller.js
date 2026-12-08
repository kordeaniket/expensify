import Card from '../models/Card.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => res.json(await Card.find({ user: req.userId }).lean()));
export const create = asyncHandler(async (req, res) =>
  res.status(201).json(await Card.create({ ...req.body, user: req.userId })));
export const remove = asyncHandler(async (req, res) => {
  await Card.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
