import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';
import PaymentMode from '../models/PaymentMode.js';
import Asset from '../models/Asset.js';
import AssetClass from '../models/AssetClass.js';
import SavingsGoal from '../models/SavingsGoal.js';
import DailyPlan from '../models/DailyPlan.js';
import VisitedPlace from '../models/VisitedPlace.js';
import Book from '../models/Book.js';
import MasterOption from '../models/MasterOption.js';
import LoanClient from '../models/LoanClient.js';
import Document from '../models/Document.js';
import DietPlan from '../models/DietPlan.js';
import DietGoal from '../models/DietGoal.js';
import Trade from '../models/Trade.js';
import YearlySummary from '../models/YearlySummary.js';
import asyncHandler from '../utils/asyncHandler.js';

const stripIds = (items = [], userId) =>
  items.map(({ _id, __v, createdAt, updatedAt, ...rest }) => ({ ...rest, user: userId }));

export const exportBackup = asyncHandler(async (req, res) => {
  const userId = req.userId;
  const [
    transactions,
    categories,
    paymentModes,
    assets,
    assetClasses,
    savingsGoals,
    dailyPlans,
    visitedPlaces,
    books,
    masters,
    loanClients,
    documents,
    dietPlans,
    dietGoals,
    trades,
    yearlySummaries,
  ] = await Promise.all([
    Transaction.find({ user: userId }).lean(),
    Category.find({ user: userId }).lean(),
    PaymentMode.find({ user: userId }).lean(),
    Asset.find({ user: userId }).lean(),
    AssetClass.find({ user: userId }).lean(),
    SavingsGoal.find({ user: userId }).lean(),
    DailyPlan.find({ user: userId }).lean(),
    VisitedPlace.find({ user: userId }).lean(),
    Book.find({ user: userId }).lean(),
    MasterOption.find({ user: userId }).lean(),
    LoanClient.find({ user: userId }).lean(),
    Document.find({ user: userId }).select('+fileData').lean(),
    DietPlan.find({ user: userId }).lean(),
    DietGoal.find({ user: userId }).lean(),
    Trade.find({ user: userId }).lean(),
    YearlySummary.find({ user: userId }).lean(),
  ]);

  const data = {
    transactions,
    categories,
    paymentModes,
    assets,
    assetClasses,
    savingsGoals,
    dailyPlans,
    visitedPlaces,
    books,
    masters,
    loanClients,
    documents,
    dietPlans,
    dietGoals,
    trades,
    yearlySummaries,
  };

  const totalRecords = Object.values(data).reduce((sum, arr) => sum + arr.length, 0);

  res.json({
    app: 'Expensify',
    version: 1,
    exportedAt: new Date().toISOString(),
    totalRecords,
    data,
  });
});

export const restoreBackup = asyncHandler(async (req, res) => {
  const userId = req.userId;
  const data = req.body?.data;
  if (!data || typeof data !== 'object') {
    return res.status(400).json({ message: 'Invalid backup file format' });
  }

  const collections = [
    [Transaction, data.transactions],
    [Category, data.categories],
    [PaymentMode, data.paymentModes],
    [Asset, data.assets],
    [AssetClass, data.assetClasses],
    [SavingsGoal, data.savingsGoals],
    [DailyPlan, data.dailyPlans],
    [VisitedPlace, data.visitedPlaces],
    [Book, data.books],
    [MasterOption, data.masters],
    [LoanClient, data.loanClients],
    [Document, data.documents],
    [DietPlan, data.dietPlans],
    [DietGoal, data.dietGoals],
    [Trade, data.trades],
    [YearlySummary, data.yearlySummaries],
  ];

  let restoredCount = 0;

  for (const [Model, items] of collections) {
    if (!Array.isArray(items)) continue;
    await Model.deleteMany({ user: userId });
    if (items.length > 0) {
      const docs = stripIds(items, userId);
      await Model.insertMany(docs);
      restoredCount += docs.length;
    }
  }

  res.json({ success: true, restoredCount });
});

export const resetTransactionalData = asyncHandler(async (req, res) => {
  const userId = req.userId;

  // Delete all user transactional/entry records while keeping Master collections intact:
  // Preserved: Category, PaymentMode, AssetClass, MasterOption
  const results = await Promise.all([
    Transaction.deleteMany({ user: userId }),
    Asset.deleteMany({ user: userId }),
    SavingsGoal.deleteMany({ user: userId }),
    DailyPlan.deleteMany({ user: userId }),
    VisitedPlace.deleteMany({ user: userId }),
    Book.deleteMany({ user: userId }),
    LoanClient.deleteMany({ user: userId }),
    Document.deleteMany({ user: userId }),
    DietPlan.deleteMany({ user: userId }),
    DietGoal.deleteMany({ user: userId }),
    Trade.deleteMany({ user: userId }),
    YearlySummary.deleteMany({ user: userId }),
  ]);

  const deletedCount = results.reduce((sum, r) => sum + (r?.deletedCount || 0), 0);

  res.json({ success: true, deletedCount });
});
