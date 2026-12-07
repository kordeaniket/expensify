const Card = require('../models/Card');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => res.json(await Card.find({ user: req.userId }).lean()));
exports.create = asyncHandler(async (req, res) =>
  res.status(201).json(await Card.create({ ...req.body, user: req.userId })));
exports.remove = asyncHandler(async (req, res) => {
  await Card.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
