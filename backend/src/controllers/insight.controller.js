import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Asset from '../models/Asset.js';
import SavingsGoal from '../models/SavingsGoal.js';
import DailyPlan from '../models/DailyPlan.js';
import VisitedPlace from '../models/VisitedPlace.js';
import Book from '../models/Book.js';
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

const getPeriodBounds = (period) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  if (period === 'today') return { start: todayStart, end: tomorrowStart };
  if (period === 'yesterday') {
    const yestStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    return { start: yestStart, end: todayStart };
  }
  if (period === 'week') {
    const diffToMon = (now.getDay() + 6) % 7;
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
    return { start: weekStart, end: tomorrowStart };
  }
  if (period === 'month') {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
    };
  }
  if (period === 'year') {
    return {
      start: new Date(now.getFullYear(), 0, 1),
      end: new Date(now.getFullYear() + 1, 0, 1),
    };
  }
  return null;
};

// GET /api/insights/dashboard?period=all|today|yesterday|week|month|year
export const dashboard = asyncHandler(async (req, res) => {
  const userId = uid(req);
  const { period = 'all' } = req.query;

  const now = new Date();
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const bounds = getPeriodBounds(period);
  const dateFilter = bounds ? { date: { $gte: bounds.start, $lt: bounds.end } } : {};
  const planDateFilter = bounds ? { date: { $gte: bounds.start, $lt: bounds.end } } : { date: { $gte: dayStart, $lt: dayEnd } };
  const placeDateFilter = bounds ? { visitDate: { $gte: bounds.start, $lt: bounds.end } } : {};

  const [
    cashflowRows,
    catRows,
    monthlyRows,
    assetRows,
    goalStats,
    planStats,
    placeStats,
    bookStats,
    recentTxns,
  ] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: userId, ...dateFilter } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, type: 'expense', ...dateFilter } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 4 },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            month: { $dateToString: { format: '%Y-%m', date: '$date' } },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]),
    Asset.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$assetClass', total: { $sum: '$currentValue' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    SavingsGoal.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalSaved: { $sum: '$savedAmount' },
          totalTarget: { $sum: '$targetAmount' },
          activeCount: { $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] } },
          completedCount: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        },
      },
    ]),
    DailyPlan.aggregate([
      { $match: { user: userId, ...planDateFilter } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: ['$isCompleted', 1, 0] } },
          plannedBudget: { $sum: '$estimatedBudget' },
        },
      },
    ]),
    VisitedPlace.aggregate([
      { $match: { user: userId, ...placeDateFilter } },
      { $group: { _id: null, count: { $sum: 1 }, spent: { $sum: '$amountSpent' } } },
    ]),
    Book.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          reading: { $sum: { $cond: [{ $eq: ['$status', 'Reading'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          pagesRead: { $sum: '$currentPage' },
        },
      },
    ]),
    Transaction.find({ user: userId, ...dateFilter }).sort({ date: -1, createdAt: -1 }).limit(5).lean(),
  ]);

  const income = cashflowRows.find((r) => r._id === 'income')?.total || 0;
  const expense = cashflowRows.find((r) => r._id === 'expense')?.total || 0;
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;

  const totalAssets = assetRows.reduce((a, r) => a + r.total, 0);
  const assetCount = assetRows.reduce((a, r) => a + r.count, 0);
  const catSum = catRows.reduce((a, r) => a + r.total, 0) || 1;

  const monthMap = {};
  for (const r of monthlyRows) {
    const m = r._id.month;
    if (!monthMap[m]) monthMap[m] = { month: m, income: 0, expense: 0 };
    monthMap[m][r._id.type] = r.total;
  }

  const g = goalStats[0] || {};
  const p = planStats[0] || {};
  const pl = placeStats[0] || {};
  const bk = bookStats[0] || {};

  res.json({
    cashflow: { income, expense, balance, savingsRate, netWorth: balance + totalAssets },
    assets: {
      totalValue: totalAssets,
      count: assetCount,
      breakdown: assetRows.slice(0, 4).map((r) => ({
        assetClass: r._id,
        total: r.total,
        percent: totalAssets > 0 ? Math.round((r.total / totalAssets) * 100) : 0,
      })),
    },
    goals: {
      totalSaved: g.totalSaved || 0,
      totalTarget: g.totalTarget || 0,
      percent: g.totalTarget > 0 ? Math.min(100, Math.round((g.totalSaved / g.totalTarget) * 100)) : 0,
      activeCount: g.activeCount || 0,
      completedCount: g.completedCount || 0,
    },
    plans: {
      total: p.total || 0,
      completed: p.completed || 0,
      percent: p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0,
      plannedBudget: p.plannedBudget || 0,
    },
    lifestyle: {
      placesCount: pl.count || 0,
      placesSpent: pl.spent || 0,
      booksTotal: bk.total || 0,
      booksReading: bk.reading || 0,
      booksCompleted: bk.completed || 0,
      pagesRead: bk.pagesRead || 0,
    },
    expenseCategories: catRows.map((r) => ({
      category: r._id,
      total: r.total,
      percent: Math.round((r.total / catSum) * 100),
    })),
    monthlyComparison: Object.values(monthMap),
    recentTransactions: recentTxns,
  });
});
