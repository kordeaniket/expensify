import mongoose from 'mongoose';
import YearlySummary from '../models/YearlySummary.js';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';

const decorate = (doc) => {
  const income = Number(doc.totalIncome) || 0;
  const expense = Number(doc.totalExpense) || 0;
  const netSavings = +(income - expense).toFixed(2);
  const savingsRate = income > 0 ? +((netSavings / income) * 100).toFixed(1) : 0;
  return {
    ...doc,
    totalIncome: income,
    totalExpense: expense,
    netSavings,
    savingsRate,
  };
};

// GET /api/yearly-history
export const list = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);

  const [savedRows, liveRows] = await Promise.all([
    YearlySummary.find({ user: req.userId }).sort({ year: -1 }).lean(),
    Transaction.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: { year: { $year: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const liveMap = {};
  for (const r of liveRows) {
    const y = r._id.year;
    if (!y) continue;
    if (!liveMap[y]) {
      liveMap[y] = { year: y, totalIncome: 0, totalExpense: 0, txnCount: 0 };
    }
    if (r._id.type === 'income') liveMap[y].totalIncome += r.total || 0;
    if (r._id.type === 'expense') liveMap[y].totalExpense += r.total || 0;
    liveMap[y].txnCount += r.count || 0;
  }

  const records = savedRows.map(decorate);
  const liveByYear = Object.values(liveMap)
    .map((entry) => decorate(entry))
    .sort((a, b) => b.year - a.year);

  const totalIncome = records.reduce((s, r) => s + r.totalIncome, 0);
  const totalExpense = records.reduce((s, r) => s + r.totalExpense, 0);
  const netSavings = +(totalIncome - totalExpense).toFixed(2);
  const savingsRate = totalIncome > 0 ? +((netSavings / totalIncome) * 100).toFixed(1) : 0;

  res.json({
    records,
    liveByYear,
    totals: {
      yearsCount: records.length,
      totalIncome: +totalIncome.toFixed(2),
      totalExpense: +totalExpense.toFixed(2),
      netSavings,
      savingsRate,
    },
  });
});

// POST /api/yearly-history (creates or updates if year already exists)
export const upsert = asyncHandler(async (req, res) => {
  const year = Math.round(Number(req.body.year));
  const totalIncome = Math.max(0, Number(req.body.totalIncome) || 0);
  const totalExpense = Math.max(0, Number(req.body.totalExpense) || 0);
  const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';

  if (!year || year < 1990 || year > 2100) {
    return res.status(400).json({ message: 'Please enter a valid year (1990 - 2100)' });
  }

  const doc = await YearlySummary.findOneAndUpdate(
    { user: req.userId, year },
    {
      $set: {
        totalIncome,
        totalExpense,
        notes,
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();

  res.status(201).json(decorate(doc));
});

// PUT /api/yearly-history/:id
export const update = asyncHandler(async (req, res) => {
  const payload = {};
  if (req.body.year !== undefined) {
    const y = Math.round(Number(req.body.year));
    if (!y || y < 1990 || y > 2100) {
      return res.status(400).json({ message: 'Please enter a valid year (1990 - 2100)' });
    }
    payload.year = y;
  }
  if (req.body.totalIncome !== undefined) {
    payload.totalIncome = Math.max(0, Number(req.body.totalIncome) || 0);
  }
  if (req.body.totalExpense !== undefined) {
    payload.totalExpense = Math.max(0, Number(req.body.totalExpense) || 0);
  }
  if (typeof req.body.notes === 'string') {
    payload.notes = req.body.notes.trim();
  }

  const doc = await YearlySummary.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  ).lean();

  if (!doc) return res.status(404).json({ message: 'Yearly record not found' });
  res.json(decorate(doc));
});

// DELETE /api/yearly-history/:id
export const remove = asyncHandler(async (req, res) => {
  await YearlySummary.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
