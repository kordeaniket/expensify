import mongoose from 'mongoose';
import DailyPlan from '../models/DailyPlan.js';
import asyncHandler from '../utils/asyncHandler.js';

const dayBounds = (dateStr) => {
  const d = dateStr ? new Date(dateStr) : new Date();
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return { start, end };
};

export const list = asyncHandler(async (req, res) => {
  const { date, status, priority, search } = req.query;
  const filter = { user: req.userId };

  if (date) {
    const { start, end } = dayBounds(date);
    filter.date = { $gte: start, $lt: end };
  }
  if (status === 'Completed') filter.isCompleted = true;
  if (status === 'Pending') filter.isCompleted = false;
  if (priority && priority !== 'All') filter.priority = priority;
  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { category: rx }];
  }

  const items = await DailyPlan.find(filter).sort({ isCompleted: 1, createdAt: -1 }).lean();
  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const { start, end } = dayBounds(req.query.date);

  const [stats] = await DailyPlan.aggregate([
    { $match: { user: userId, date: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: { $sum: { $cond: ['$isCompleted', 1, 0] } },
        plannedBudget: { $sum: '$estimatedBudget' },
        highPriorityPending: {
          $sum: {
            $cond: [
              { $and: [{ $eq: ['$isCompleted', false] }, { $eq: ['$priority', 'High'] }] },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const total = stats?.total || 0;
  const completed = stats?.completed || 0;
  res.json({
    total,
    completed,
    pending: total - completed,
    completionPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
    plannedBudget: stats?.plannedBudget || 0,
    highPriorityPending: stats?.highPriorityPending || 0,
  });
});

export const create = asyncHandler(async (req, res) => {
  const title = req.body.title?.trim();
  if (!title) return res.status(400).json({ message: 'Plan title is required' });

  const subtasks = Array.isArray(req.body.subtasks)
    ? req.body.subtasks
        .map((s) => (typeof s === 'string' ? { title: s.trim(), done: false } : { title: s.title?.trim(), done: Boolean(s.done) }))
        .filter((s) => s.title)
    : [];

  const plan = await DailyPlan.create({
    user: req.userId,
    title,
    description: req.body.description?.trim() || '',
    date: req.body.date || new Date(),
    timeSlot: req.body.timeSlot?.trim() || '09:00 AM',
    category: req.body.category?.trim() || 'Work',
    priority: req.body.priority || 'Medium',
    estimatedBudget: Math.max(0, Number(req.body.estimatedBudget) || 0),
    color: req.body.color || '#8B5CF6',
    subtasks,
  });
  res.status(201).json(plan);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.title === 'string') payload.title = payload.title.trim();
  if (typeof payload.description === 'string') payload.description = payload.description.trim();
  if (payload.estimatedBudget !== undefined) {
    payload.estimatedBudget = Math.max(0, Number(payload.estimatedBudget) || 0);
  }
  if (Array.isArray(payload.subtasks)) {
    payload.subtasks = payload.subtasks
      .map((s) => (typeof s === 'string' ? { title: s.trim(), done: false } : { _id: s._id, title: s.title?.trim(), done: Boolean(s.done) }))
      .filter((s) => s.title);
  }

  const plan = await DailyPlan.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!plan) return res.status(404).json({ message: 'Daily plan not found' });
  res.json(plan);
});

export const toggle = asyncHandler(async (req, res) => {
  const plan = await DailyPlan.findOne({ _id: req.params.id, user: req.userId });
  if (!plan) return res.status(404).json({ message: 'Daily plan not found' });

  plan.isCompleted = !plan.isCompleted;
  plan.completedAt = plan.isCompleted ? new Date() : undefined;
  await plan.save();
  res.json(plan);
});

export const toggleSubtask = asyncHandler(async (req, res) => {
  const plan = await DailyPlan.findOne({ _id: req.params.id, user: req.userId });
  if (!plan) return res.status(404).json({ message: 'Daily plan not found' });

  const sub = plan.subtasks.id(req.params.subId);
  if (!sub) return res.status(404).json({ message: 'Subtask not found' });

  sub.done = !sub.done;
  await plan.save();
  res.json(plan);
});

export const remove = asyncHandler(async (req, res) => {
  await DailyPlan.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
