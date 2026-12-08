import mongoose from 'mongoose';
import SavingsGoal from '../models/SavingsGoal.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { user: req.userId, ...(status && status !== 'All' && { status }) };
  const items = await SavingsGoal.find(filter).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const [stats] = await SavingsGoal.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        totalSaved: { $sum: '$savedAmount' },
        totalTarget: { $sum: '$targetAmount' },
        totalCount: { $sum: 1 },
        completedCount: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        activeCount: { $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] } },
      },
    },
  ]);

  const totalSaved = stats?.totalSaved || 0;
  const totalTarget = stats?.totalTarget || 0;
  res.json({
    totalSaved,
    totalTarget,
    overallPercent: totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0,
    totalCount: stats?.totalCount || 0,
    completedCount: stats?.completedCount || 0,
    activeCount: stats?.activeCount || 0,
  });
});

export const create = asyncHandler(async (req, res) => {
  const title = req.body.title?.trim();
  const targetAmount = Number(req.body.targetAmount);
  const savedAmount = Math.max(0, Number(req.body.savedAmount) || 0);

  if (!title) return res.status(400).json({ message: 'Goal title is required' });
  if (!targetAmount || targetAmount <= 0) {
    return res.status(400).json({ message: 'Target amount must be greater than 0' });
  }

  const status = savedAmount >= targetAmount ? 'Completed' : req.body.status || 'Active';
  const contributions = savedAmount > 0 ? [{ amount: savedAmount, note: 'Initial deposit' }] : [];

  const goal = await SavingsGoal.create({
    user: req.userId,
    title,
    category: req.body.category?.trim() || 'Emergency Fund',
    targetAmount,
    savedAmount,
    targetDate: req.body.targetDate || undefined,
    priority: req.body.priority || 'Medium',
    color: req.body.color || '#F2B93B',
    notes: req.body.notes?.trim() || '',
    status,
    contributions,
  });
  res.status(201).json(goal);
});

export const update = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.userId });
  if (!goal) return res.status(404).json({ message: 'Savings goal not found' });

  if (typeof req.body.title === 'string') goal.title = req.body.title.trim();
  if (typeof req.body.category === 'string') goal.category = req.body.category.trim();
  if (req.body.targetAmount !== undefined) goal.targetAmount = Number(req.body.targetAmount);
  if (req.body.savedAmount !== undefined) goal.savedAmount = Math.max(0, Number(req.body.savedAmount));
  if (req.body.targetDate !== undefined) goal.targetDate = req.body.targetDate;
  if (req.body.priority) goal.priority = req.body.priority;
  if (req.body.color) goal.color = req.body.color;
  if (typeof req.body.notes === 'string') goal.notes = req.body.notes.trim();

  if (goal.savedAmount >= goal.targetAmount) {
    goal.status = 'Completed';
  } else if (req.body.status) {
    goal.status = req.body.status;
  } else if (goal.status === 'Completed') {
    goal.status = 'Active';
  }

  await goal.save();
  res.json(goal);
});

export const contribute = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount);
  if (!amount || Number.isNaN(amount)) {
    return res.status(400).json({ message: 'Valid contribution amount is required' });
  }

  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.userId });
  if (!goal) return res.status(404).json({ message: 'Savings goal not found' });

  goal.savedAmount = Math.max(0, goal.savedAmount + amount);
  goal.contributions.unshift({
    amount,
    note: req.body.note?.trim() || (amount > 0 ? 'Deposit' : 'Withdrawal'),
    date: req.body.date || new Date(),
  });
  goal.status = goal.savedAmount >= goal.targetAmount ? 'Completed' : 'Active';

  await goal.save();
  res.json(goal);
});

export const remove = asyncHandler(async (req, res) => {
  await SavingsGoal.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
