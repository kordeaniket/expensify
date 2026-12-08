import PaymentMode from '../models/PaymentMode.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const items = await PaymentMode.find({ user: req.userId }).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const create = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: 'Payment mode name is required' });
  const mode = await PaymentMode.create({
    user: req.userId,
    name,
    modeType: req.body.modeType || 'UPI / QR Code',
    color: req.body.color || '#16C5D8',
  });
  res.status(201).json(mode);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.name === 'string') payload.name = payload.name.trim();
  const mode = await PaymentMode.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!mode) return res.status(404).json({ message: 'Payment mode not found' });
  res.json(mode);
});

export const remove = asyncHandler(async (req, res) => {
  await PaymentMode.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
