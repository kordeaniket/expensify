import SavingsGoal from '../models/SavingsGoal.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { status, goalType } = req.query;
  const filter = {
    user: req.userId,
    ...(status && status !== 'All' && { status }),
    ...(goalType && goalType !== 'All' && { goalType }),
  };
  const items = await SavingsGoal.find(filter).sort({ createdAt: -1 }).lean();
  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const docs = await SavingsGoal.find({ user: req.userId })
    .select('goalType targetAmount savedAmount status')
    .lean();

  let totalSaved = 0;
  let totalTarget = 0;
  let completedCount = 0;
  let activeCount = 0;
  let savingsCount = 0;
  let numericCount = 0;
  let milestoneCount = 0;
  let percentSum = 0;

  for (const g of docs) {
    const type = g.goalType || 'savings';
    const target = Number(g.targetAmount) || 0;
    const saved = Number(g.savedAmount) || 0;
    const done = g.status === 'Completed' || (target > 0 && saved >= target);

    if (done) completedCount += 1;
    else activeCount += 1;

    if (type === 'savings') {
      savingsCount += 1;
      totalSaved += saved;
      totalTarget += target;
    } else if (type === 'numeric') {
      numericCount += 1;
    } else {
      milestoneCount += 1;
    }

    const pct = done ? 100 : target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    percentSum += pct;
  }

  const totalCount = docs.length;
  const overallPercent = totalCount > 0 ? Math.round(percentSum / totalCount) : 0;

  res.json({
    totalSaved,
    totalTarget,
    overallPercent,
    totalCount,
    completedCount,
    activeCount,
    savingsCount,
    numericCount,
    milestoneCount,
  });
});

export const create = asyncHandler(async (req, res) => {
  const title = req.body.title?.trim();
  const goalType = ['savings', 'numeric', 'milestone'].includes(req.body.goalType)
    ? req.body.goalType
    : 'savings';
  const unit = goalType === 'milestone' ? '%' : goalType === 'numeric' ? (req.body.unit?.trim() || 'units') : 'INR';

  if (!title) return res.status(400).json({ message: 'Goal title is required' });

  let targetAmount = Number(req.body.targetAmount);
  let savedAmount = Math.max(0, Number(req.body.savedAmount) || 0);

  if (goalType === 'milestone') {
    targetAmount = 100;
    savedAmount = Math.min(100, savedAmount);
  } else if (!targetAmount || targetAmount <= 0) {
    return res.status(400).json({
      message: goalType === 'savings' ? 'Target amount must be greater than 0' : 'Target value must be greater than 0',
    });
  }

  const status =
    req.body.status === 'Completed' || savedAmount >= targetAmount
      ? 'Completed'
      : req.body.status || 'Active';

  if (status === 'Completed' && goalType === 'milestone') {
    savedAmount = 100;
  }

  const contributions =
    savedAmount > 0
      ? [{ amount: savedAmount, note: goalType === 'savings' ? 'Initial deposit' : 'Initial progress' }]
      : [];

  const goal = await SavingsGoal.create({
    user: req.userId,
    title,
    category: req.body.category?.trim() || 'Personal',
    goalType,
    unit,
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
  if (!goal) return res.status(404).json({ message: 'Goal not found' });

  if (typeof req.body.title === 'string') goal.title = req.body.title.trim();
  if (typeof req.body.category === 'string') goal.category = req.body.category.trim();
  if (['savings', 'numeric', 'milestone'].includes(req.body.goalType)) {
    goal.goalType = req.body.goalType;
  }
  if (typeof req.body.unit === 'string') goal.unit = req.body.unit.trim();
  if (req.body.targetAmount !== undefined) {
    goal.targetAmount = goal.goalType === 'milestone' ? 100 : Number(req.body.targetAmount);
  }
  if (req.body.savedAmount !== undefined) {
    goal.savedAmount = Math.max(0, Number(req.body.savedAmount));
    if (goal.goalType === 'milestone') {
      goal.savedAmount = Math.min(100, goal.savedAmount);
    }
  }
  if (req.body.targetDate !== undefined) goal.targetDate = req.body.targetDate;
  if (req.body.priority) goal.priority = req.body.priority;
  if (req.body.color) goal.color = req.body.color;
  if (typeof req.body.notes === 'string') goal.notes = req.body.notes.trim();

  if (goal.status === 'Completed' && req.body.status === 'Active' && goal.savedAmount >= goal.targetAmount) {
    goal.status = 'Active';
  } else if (req.body.status === 'Completed' || (goal.targetAmount > 0 && goal.savedAmount >= goal.targetAmount)) {
    goal.status = 'Completed';
    if (goal.goalType === 'milestone') goal.savedAmount = 100;
  } else if (req.body.status) {
    goal.status = req.body.status;
  } else if (goal.status === 'Completed') {
    goal.status = 'Active';
  }

  await goal.save();
  res.json(goal);
});

export const contribute = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.userId });
  if (!goal) return res.status(404).json({ message: 'Goal not found' });

  // Allow direct setProgress (used for Milestone goals: 0–100% or Mark Complete)
  if (req.body.setProgress !== undefined) {
    const nextVal = Math.max(0, Number(req.body.setProgress) || 0);
    const delta = nextVal - goal.savedAmount;
    goal.savedAmount = goal.goalType === 'milestone' ? Math.min(100, nextVal) : nextVal;
    goal.contributions.unshift({
      amount: delta,
      note: req.body.note?.trim() || (goal.savedAmount >= goal.targetAmount ? 'Completed!' : `Progress set to ${goal.savedAmount}${goal.unit === '%' ? '%' : ` ${goal.unit}`}`),
      date: req.body.date || new Date(),
    });
  } else {
    const amount = Number(req.body.amount);
    if (!amount || Number.isNaN(amount)) {
      return res.status(400).json({ message: 'Valid progress value is required' });
    }
    goal.savedAmount = Math.max(0, goal.savedAmount + amount);
    if (goal.goalType === 'milestone') {
      goal.savedAmount = Math.min(100, goal.savedAmount);
    }
    goal.contributions.unshift({
      amount,
      note:
        req.body.note?.trim() ||
        (goal.goalType === 'savings'
          ? amount > 0 ? 'Deposit' : 'Withdrawal'
          : amount > 0 ? 'Progress added' : 'Progress reduced'),
      date: req.body.date || new Date(),
    });
  }

  goal.status = goal.targetAmount > 0 && goal.savedAmount >= goal.targetAmount ? 'Completed' : 'Active';

  await goal.save();
  res.json(goal);
});

export const remove = asyncHandler(async (req, res) => {
  await SavingsGoal.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
