import DietPlan from '../models/DietPlan.js';
import DietGoal from '../models/DietGoal.js';
import asyncHandler from '../utils/asyncHandler.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MEAL_ORDER = {
  Breakfast: 1,
  'Pre-Workout': 2,
  'Mid-Morning': 3,
  Lunch: 4,
  'Evening Snack': 5,
  'Post-Workout': 6,
  Dinner: 7,
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function getDayShort(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Mon';
  return WEEKDAYS[d.getDay()];
}

function sumMacros(items = []) {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein: acc.protein + (Number(item.protein) || 0),
      carbs: acc.carbs + (Number(item.carbs) || 0),
      fats: acc.fats + (Number(item.fats) || 0),
      fiber: acc.fiber + (Number(item.fiber) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
  );
}

function sortMeals(items = []) {
  return items.sort((a, b) => {
    const oa = MEAL_ORDER[a.mealType] || 99;
    const ob = MEAL_ORDER[b.mealType] || 99;
    if (oa !== ob) return oa - ob;
    return (a.time || '').localeCompare(b.time || '');
  });
}

async function getOrCreateGoal(userId) {
  let goal = await DietGoal.findOne({ user: userId });
  if (!goal) {
    goal = await DietGoal.create({ user: userId });
  }
  return goal;
}

export const listPlans = asyncHandler(async (req, res) => {
  const mode = req.query.mode === 'weekly' ? 'weekly' : 'daily';
  const filter = { user: req.userId, planMode: mode };

  if (mode === 'daily') {
    filter.date = req.query.date || todayIso();
  } else if (req.query.dayOfWeek && req.query.dayOfWeek !== 'All') {
    filter.dayOfWeek = req.query.dayOfWeek;
  }

  const items = await DietPlan.find(filter).lean();
  res.json(sortMeals(items));
});

export const getSummary = asyncHandler(async (req, res) => {
  const date = req.query.date || todayIso();
  const dayOfWeek = req.query.dayOfWeek || getDayShort(date);

  const [goal, dailyMeals, weeklyMeals] = await Promise.all([
    getOrCreateGoal(req.userId),
    DietPlan.find({ user: req.userId, planMode: 'daily', date }).lean(),
    DietPlan.find({ user: req.userId, planMode: 'weekly' }).lean(),
  ]);

  const consumedMeals = dailyMeals.filter((m) => m.completed);
  const consumed = sumMacros(consumedMeals);
  const planned = sumMacros(dailyMeals);

  const waterEntry = (goal.waterLogs || []).find((w) => w.date === date);
  const weeklyCounts = {};
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d) => {
    weeklyCounts[d] = 0;
  });
  weeklyMeals.forEach((m) => {
    if (m.dayOfWeek && weeklyCounts[m.dayOfWeek] !== undefined) {
      weeklyCounts[m.dayOfWeek] += 1;
    }
  });

  res.json({
    date,
    dayOfWeek,
    totalMeals: dailyMeals.length,
    completedMeals: consumedMeals.length,
    consumed,
    planned,
    waterGlasses: waterEntry?.glasses || 0,
    weeklyCounts,
    todayTemplateCount: weeklyCounts[dayOfWeek] || 0,
    goals: {
      goalType: goal.goalType,
      targetCalories: goal.targetCalories,
      targetProtein: goal.targetProtein,
      targetCarbs: goal.targetCarbs,
      targetFats: goal.targetFats,
      targetWaterGlasses: goal.targetWaterGlasses,
      currentWeight: goal.currentWeight,
      targetWeight: goal.targetWeight,
    },
  });
});

export const createPlan = asyncHandler(async (req, res) => {
  const title = req.body.title?.trim();
  const mealType = req.body.mealType?.trim() || 'Breakfast';
  const planMode = req.body.planMode === 'weekly' ? 'weekly' : 'daily';

  if (!title) return res.status(400).json({ message: 'Meal title is required' });

  const date = planMode === 'daily' ? req.body.date || todayIso() : '';
  const dayOfWeek = planMode === 'weekly' ? req.body.dayOfWeek || 'Mon' : '';

  const doc = await DietPlan.create({
    user: req.userId,
    planMode,
    date,
    dayOfWeek,
    mealType,
    title,
    foodItems: req.body.foodItems?.trim() || '',
    time: req.body.time?.trim() || '',
    calories: Math.max(0, Number(req.body.calories) || 0),
    protein: Math.max(0, Number(req.body.protein) || 0),
    carbs: Math.max(0, Number(req.body.carbs) || 0),
    fats: Math.max(0, Number(req.body.fats) || 0),
    fiber: Math.max(0, Number(req.body.fiber) || 0),
    completed: planMode === 'daily' ? Boolean(req.body.completed) : false,
    color: req.body.color || '#10B981',
    notes: req.body.notes?.trim() || '',
  });

  res.status(201).json(doc);
});

export const updatePlan = asyncHandler(async (req, res) => {
  const doc = await DietPlan.findOne({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ message: 'Meal plan not found' });

  if (typeof req.body.mealType === 'string' && req.body.mealType.trim()) {
    doc.mealType = req.body.mealType.trim();
  }
  if (typeof req.body.title === 'string' && req.body.title.trim()) {
    doc.title = req.body.title.trim();
  }
  if (typeof req.body.foodItems === 'string') doc.foodItems = req.body.foodItems.trim();
  if (typeof req.body.time === 'string') doc.time = req.body.time.trim();
  if (typeof req.body.notes === 'string') doc.notes = req.body.notes.trim();
  if (typeof req.body.date === 'string') doc.date = req.body.date.trim();
  if (typeof req.body.dayOfWeek === 'string') doc.dayOfWeek = req.body.dayOfWeek.trim();
  if (req.body.color) doc.color = req.body.color;
  if (req.body.calories !== undefined) doc.calories = Math.max(0, Number(req.body.calories) || 0);
  if (req.body.protein !== undefined) doc.protein = Math.max(0, Number(req.body.protein) || 0);
  if (req.body.carbs !== undefined) doc.carbs = Math.max(0, Number(req.body.carbs) || 0);
  if (req.body.fats !== undefined) doc.fats = Math.max(0, Number(req.body.fats) || 0);
  if (req.body.fiber !== undefined) doc.fiber = Math.max(0, Number(req.body.fiber) || 0);
  if (typeof req.body.completed === 'boolean') doc.completed = req.body.completed;

  await doc.save();
  res.json(doc);
});

export const togglePlan = asyncHandler(async (req, res) => {
  const doc = await DietPlan.findOne({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ message: 'Meal plan not found' });
  doc.completed = !doc.completed;
  await doc.save();
  res.json(doc);
});

export const deletePlan = asyncHandler(async (req, res) => {
  await DietPlan.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});

export const copyWeeklyToDaily = asyncHandler(async (req, res) => {
  const date = req.body.date || todayIso();
  const dayOfWeek = req.body.dayOfWeek || getDayShort(date);

  const [templates, existing] = await Promise.all([
    DietPlan.find({ user: req.userId, planMode: 'weekly', dayOfWeek }).lean(),
    DietPlan.find({ user: req.userId, planMode: 'daily', date }).select('mealType title').lean(),
  ]);

  if (!templates.length) {
    return res.json({ success: true, copiedCount: 0, message: `No weekly meals found for ${dayOfWeek}.` });
  }

  const existingKeys = new Set(existing.map((e) => `${e.mealType}:${e.title.toLowerCase()}`));
  const docsToInsert = templates
    .filter((t) => !existingKeys.has(`${t.mealType}:${t.title.toLowerCase()}`))
    .map((t) => ({
      user: req.userId,
      planMode: 'daily',
      date,
      dayOfWeek: '',
      mealType: t.mealType,
      title: t.title,
      foodItems: t.foodItems || '',
      time: t.time || '',
      calories: t.calories || 0,
      protein: t.protein || 0,
      carbs: t.carbs || 0,
      fats: t.fats || 0,
      fiber: t.fiber || 0,
      completed: false,
      color: t.color || '#10B981',
      notes: t.notes || '',
    }));

  if (docsToInsert.length > 0) {
    await DietPlan.insertMany(docsToInsert);
  }

  res.json({ success: true, copiedCount: docsToInsert.length });
});

export const getGoals = asyncHandler(async (req, res) => {
  const goal = await getOrCreateGoal(req.userId);
  res.json(goal);
});

export const updateGoals = asyncHandler(async (req, res) => {
  const goal = await getOrCreateGoal(req.userId);
  if (req.body.goalType) goal.goalType = req.body.goalType;
  if (req.body.targetCalories !== undefined) goal.targetCalories = Math.max(0, Number(req.body.targetCalories) || 0);
  if (req.body.targetProtein !== undefined) goal.targetProtein = Math.max(0, Number(req.body.targetProtein) || 0);
  if (req.body.targetCarbs !== undefined) goal.targetCarbs = Math.max(0, Number(req.body.targetCarbs) || 0);
  if (req.body.targetFats !== undefined) goal.targetFats = Math.max(0, Number(req.body.targetFats) || 0);
  if (req.body.targetWaterGlasses !== undefined) {
    goal.targetWaterGlasses = Math.max(1, Number(req.body.targetWaterGlasses) || 8);
  }
  if (req.body.currentWeight !== undefined) goal.currentWeight = Math.max(0, Number(req.body.currentWeight) || 0);
  if (req.body.targetWeight !== undefined) goal.targetWeight = Math.max(0, Number(req.body.targetWeight) || 0);
  await goal.save();
  res.json(goal);
});

export const updateWater = asyncHandler(async (req, res) => {
  const date = req.body.date || todayIso();
  const goal = await getOrCreateGoal(req.userId);
  const idx = goal.waterLogs.findIndex((w) => w.date === date);

  let nextGlasses = 0;
  if (typeof req.body.glasses === 'number') {
    nextGlasses = Math.max(0, Math.round(req.body.glasses));
  } else {
    const current = idx >= 0 ? goal.waterLogs[idx].glasses : 0;
    const delta = Number(req.body.delta) || 0;
    nextGlasses = Math.max(0, current + delta);
  }

  if (idx >= 0) {
    goal.waterLogs[idx].glasses = nextGlasses;
  } else {
    goal.waterLogs.push({ date, glasses: nextGlasses });
  }

  // Keep last 90 days to prevent unbounded growth
  if (goal.waterLogs.length > 90) {
    goal.waterLogs = goal.waterLogs.slice(-90);
  }

  await goal.save();
  res.json({ date, glasses: nextGlasses });
});
