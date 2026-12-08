import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, type, category, paymentMode, search, startDate, endDate } = req.query;
  const filter = {
    user: req.userId,
    ...(type && { type }),
    ...(category && category !== 'All' && { category }),
    ...(paymentMode && { paymentMode }),
  };
  if (startDate || endDate) {
    filter.date = {
      ...(startDate && { $gte: new Date(startDate) }),
      ...(endDate && { $lte: new Date(endDate) }),
    };
  }
  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: rx }, { category: rx }, { subcategory: rx }, { note: rx }];
  }
  const items = await Transaction.find(filter)
    .sort({ date: -1, createdAt: -1 }).skip((page - 1) * limit).limit(+limit).lean();
  res.json(items);
});

export const expenseSummary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const [stats] = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense' } },
    {
      $group: {
        _id: null,
        totalExpense: { $sum: '$amount' },
        count: { $sum: 1 },
        thisMonthExpense: {
          $sum: {
            $cond: [
              { $and: [{ $gte: ['$date', startOfMonth] }, { $lt: ['$date', endOfMonth] }] },
              '$amount',
              0,
            ],
          },
        },
        todayExpense: {
          $sum: {
            $cond: [
              { $and: [{ $gte: ['$date', startOfDay] }, { $lt: ['$date', endOfDay] }] },
              '$amount',
              0,
            ],
          },
        },
      },
    },
  ]);

  const [topCat] = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense' } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
    { $limit: 1 },
  ]);

  res.json({
    totalExpense: stats?.totalExpense || 0,
    thisMonthExpense: stats?.thisMonthExpense || 0,
    todayExpense: stats?.todayExpense || 0,
    count: stats?.count || 0,
    topCategory: topCat ? { name: topCat._id, total: topCat.total } : null,
  });
});

export const incomeSummary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [stats] = await Transaction.aggregate([
    { $match: { user: userId, type: 'income' } },
    {
      $group: {
        _id: null,
        totalIncome: { $sum: '$amount' },
        count: { $sum: 1 },
        thisMonthIncome: {
          $sum: {
            $cond: [
              { $and: [{ $gte: ['$date', startOfMonth] }, { $lt: ['$date', endOfMonth] }] },
              '$amount',
              0,
            ],
          },
        },
        totalSalary: {
          $sum: {
            $cond: [{ $regexMatch: { input: '$category', regex: /salary/i } }, '$amount', 0],
          },
        },
      },
    },
  ]);

  res.json(
    stats
      ? {
          totalIncome: stats.totalIncome,
          thisMonthIncome: stats.thisMonthIncome,
          totalSalary: stats.totalSalary,
          count: stats.count,
        }
      : { totalIncome: 0, thisMonthIncome: 0, totalSalary: 0, count: 0 }
  );
});

export const create = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount);
  if (!amount || amount <= 0) return res.status(400).json({ message: 'Valid amount is required' });
  const category = req.body.category || 'General';
  const title = req.body.title?.trim() || category;
  res.status(201).json(await Transaction.create({ ...req.body, amount, category, title, user: req.userId }));
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.amount !== undefined) payload.amount = Number(payload.amount);
  if (payload.category && !payload.title) payload.title = payload.category;
  const doc = await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, payload, { new: true });
  if (!doc) return res.status(404).json({ message: 'Transaction not found' });
  res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
  await Transaction.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
