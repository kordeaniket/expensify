const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, type } = req.query;
  const filter = { user: req.userId, ...(type && { type }) };
  const items = await Transaction.find(filter)
    .sort({ date: -1 }).skip((page - 1) * limit).limit(+limit).lean();
  res.json(items);
});
exports.create = asyncHandler(async (req, res) =>
  res.status(201).json(await Transaction.create({ ...req.body, user: req.userId })));
exports.update = asyncHandler(async (req, res) =>
  res.json(await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, req.body, { new: true })));
exports.remove = asyncHandler(async (req, res) => {
  await Transaction.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
