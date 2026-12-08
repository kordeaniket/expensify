import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';

const uid = (req) => new mongoose.Types.ObjectId(req.userId);

// GET /api/insights/summary -> balance + totals
export const summary = asyncHandler(async (req, res) => {
  const rows = await Transaction.aggregate([
    { $match: { user: uid(req) } },
    { $group: { _id: '$type', total: { $sum: '$amount' } } },
  ]);
  const get = (t) => rows.find((r) => r._id === t)?.total || 0;
  res.json({ income: get('income'), expense: get('expense'), balance: get('income') - get('expense') });
});

// GET /api/insights/categories -> percent split (Welcome rings)
export const categories = asyncHandler(async (req, res) => {
  const rows = await Transaction.aggregate([
    { $match: { user: uid(req), type: 'expense' } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
  ]);
  const sum = rows.reduce((a, r) => a + r.total, 0) || 1;
  res.json(rows.map((r) => ({ category: r._id, total: r.total, percent: Math.round((r.total / sum) * 100) })));
});

// GET /api/insights/trend?range=daily|monthly|yearly&type=income|expense
export const trend = asyncHandler(async (req, res) => {
  const { range = 'daily', type = 'expense' } = req.quvery;
  const fmt = { daily: '%Y-%m-%d', monthly: '%Y-%m', yearly: '%Y' }[range] || '%Y-%m-%d';
  const rows = await Transaction.aggregate([
    { $match: { user: uid(req), type } },
    { $group: { _id: { $dateToString: { format: fmt, date: '$date' } }, total: { $sum: '$amount' } } },
    { $sort: { _id: 1 } },
    { $limit: 31 },
  ]);
  res.json(rows.map((r) => ({ label: r._id, value: r.total })));
});
