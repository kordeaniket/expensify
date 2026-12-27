import Category from '../models/Category.js';
import PaymentMode from '../models/PaymentMode.js';
import AssetClass from '../models/AssetClass.js';
import MasterOption from '../models/MasterOption.js';

export const DEFAULT_CATEGORIES = [
  // Expense
  { name: 'Food & Dining', type: 'expense', color: '#F26B3A', subcategories: ['Groceries', 'Restaurants', 'Coffee & Snacks', 'Food Delivery'] },
  { name: 'Transport', type: 'expense', color: '#16C5D8', subcategories: ['Fuel', 'Cab / Auto', 'Metro / Bus', 'Parking'] },
  { name: 'Bills & Utilities', type: 'expense', color: '#8B5CF6', subcategories: ['Electricity', 'Water', 'Internet / WiFi', 'Mobile Recharge', 'Gas'] },
  { name: 'Shopping', type: 'expense', color: '#EC4899', subcategories: ['Clothing', 'Electronics', 'Home Essentials'] },
  { name: 'Health & Medical', type: 'expense', color: '#3DDC97', subcategories: ['Doctor', 'Medicines', 'Gym & Fitness'] },
  { name: 'Entertainment', type: 'expense', color: '#F2B93B', subcategories: ['Movies', 'OTT Subscriptions', 'Games'] },
  { name: 'Rent & Housing', type: 'expense', color: '#3B82F6', subcategories: ['House Rent', 'Maintenance'] },
  { name: 'Education', type: 'expense', color: '#16C5D8', subcategories: ['Courses', 'Books', 'Tuition'] },
  // Income
  { name: 'Salary', type: 'income', color: '#3DDC97', subcategories: ['Monthly Salary', 'Bonus', 'Reimbursement'] },
  { name: 'Freelance', type: 'income', color: '#16C5D8', subcategories: ['Client Project', 'Consulting'] },
  { name: 'Business', type: 'income', color: '#F2B93B', subcategories: ['Sales', 'Commission'] },
  { name: 'Investments', type: 'income', color: '#8B5CF6', subcategories: ['Dividends', 'Interest', 'Capital Gains'] },
  { name: 'Gift & Cashback', type: 'income', color: '#EC4899', subcategories: ['Cashback', 'Family Gift'] },
];

export const DEFAULT_PAYMENT_MODES = [
  { name: 'Cash Wallet', modeType: 'Cash', color: '#3DDC97' },
  { name: 'GPay / PhonePe UPI', modeType: 'UPI / QR Code', color: '#16C5D8' },
  { name: 'Paytm UPI', modeType: 'UPI / QR Code', color: '#3B82F6' },
  { name: 'Credit Card', modeType: 'Credit Card', color: '#F43F5E' },
  { name: 'Debit Card', modeType: 'Debit Card', color: '#F2B93B' },
  { name: 'Net Banking', modeType: 'Net Banking', color: '#8B5CF6' },
];

export const DEFAULT_ASSET_CLASSES = [
  { name: 'Savings Account Balance', color: '#16C5D8' },
  { name: 'Fixed Deposit (FD)', color: '#3DDC97' },
  { name: 'Mutual Funds / SIP', color: '#8B5CF6' },
  { name: 'Stocks / Demat', color: '#F2B93B' },
  { name: 'Gold / Silver', color: '#F26B3A' },
  { name: 'PPF / EPF', color: '#3B82F6' },
  { name: 'Real Estate', color: '#EC4899' },
];

export const DEFAULT_MASTER_OPTIONS = [
  // Goal Categories
  { group: 'goal_category', name: 'Emergency Fund', color: '#F43F5E' },
  { group: 'goal_category', name: 'Travel & Vacation', color: '#16C5D8' },
  { group: 'goal_category', name: 'Home & Property', color: '#3B82F6' },
  { group: 'goal_category', name: 'Gadgets & Tech', color: '#8B5CF6' },
  { group: 'goal_category', name: 'Vehicle', color: '#F26B3A' },
  { group: 'goal_category', name: 'Education', color: '#3DDC97' },
  { group: 'goal_category', name: 'Wedding', color: '#EC4899' },
  { group: 'goal_category', name: 'Retirement', color: '#F2B93B' },
  // Plan Categories
  { group: 'plan_category', name: 'Work', color: '#8B5CF6' },
  { group: 'plan_category', name: 'Finance & Bills', color: '#F2B93B' },
  { group: 'plan_category', name: 'Health & Fitness', color: '#3DDC97' },
  { group: 'plan_category', name: 'Personal', color: '#16C5D8' },
  { group: 'plan_category', name: 'Family', color: '#EC4899' },
  { group: 'plan_category', name: 'Learning', color: '#3B82F6' },
  { group: 'plan_category', name: 'Shopping', color: '#F26B3A' },
  // Place Categories
  { group: 'place_category', name: 'Vacation', color: '#F26B3A' },
  { group: 'place_category', name: 'Weekend Trip', color: '#16C5D8' },
  { group: 'place_category', name: 'Nature & Hills', color: '#3DDC97' },
  { group: 'place_category', name: 'Beach', color: '#3B82F6' },
  { group: 'place_category', name: 'Heritage & Temple', color: '#F2B93B' },
  { group: 'place_category', name: 'Food & Cafe', color: '#EC4899' },
  { group: 'place_category', name: 'Business Trip', color: '#8B5CF6' },
  // Book Genres
  { group: 'book_genre', name: 'Finance & Investing', color: '#3DDC97' },
  { group: 'book_genre', name: 'Self-Help', color: '#F2B93B' },
  { group: 'book_genre', name: 'Business', color: '#3B82F6' },
  { group: 'book_genre', name: 'Productivity', color: '#8B5CF6' },
  { group: 'book_genre', name: 'Technology', color: '#16C5D8' },
  { group: 'book_genre', name: 'Biography', color: '#F26B3A' },
  { group: 'book_genre', name: 'Fiction', color: '#EC4899' },
  // Personal Document Types
  { group: 'document_type', name: 'Aadhaar Card', color: '#F26B3A' },
  { group: 'document_type', name: 'PAN Card', color: '#3B82F6' },
  { group: 'document_type', name: 'Driving License', color: '#3DDC97' },
  { group: 'document_type', name: 'Passport', color: '#8B5CF6' },
  { group: 'document_type', name: 'Voter ID', color: '#16C5D8' },
  { group: 'document_type', name: 'Ration Card', color: '#F2B93B' },
  { group: 'document_type', name: 'Birth Certificate', color: '#EC4899' },
  { group: 'document_type', name: 'Education Certificate', color: '#6366F1' },
  { group: 'document_type', name: 'Insurance Policy', color: '#14B8A6' },
  { group: 'document_type', name: 'Vehicle RC', color: '#F97316' },
  // Company Document Types
  { group: 'company_doc_type', name: 'Offer Letter', color: '#3B82F6' },
  { group: 'company_doc_type', name: 'Appointment Letter', color: '#6366F1' },
  { group: 'company_doc_type', name: 'Joining Letter', color: '#16C5D8' },
  { group: 'company_doc_type', name: 'Salary Slip', color: '#3DDC97' },
  { group: 'company_doc_type', name: 'Bank Statement', color: '#F2B93B' },
  { group: 'company_doc_type', name: 'Experience Letter', color: '#8B5CF6' },
  { group: 'company_doc_type', name: 'Relieving Letter', color: '#EC4899' },
  { group: 'company_doc_type', name: 'Form 16 / Tax', color: '#F26B3A' },
  { group: 'company_doc_type', name: 'Appraisal Letter', color: '#14B8A6' },
  { group: 'company_doc_type', name: 'ID Card', color: '#64748B' },
  // Diet Meal Types
  { group: 'diet_meal_type', name: 'Breakfast', color: '#F2B93B' },
  { group: 'diet_meal_type', name: 'Pre-Workout', color: '#F26B3A' },
  { group: 'diet_meal_type', name: 'Mid-Morning', color: '#16C5D8' },
  { group: 'diet_meal_type', name: 'Lunch', color: '#3DDC97' },
  { group: 'diet_meal_type', name: 'Evening Snack', color: '#EC4899' },
  { group: 'diet_meal_type', name: 'Post-Workout', color: '#8B5CF6' },
  { group: 'diet_meal_type', name: 'Dinner', color: '#3B82F6' },
  // Indian Stock Market Trade Strategies
  { group: 'trade_strategy', name: 'Breakout', color: '#3DDC97' },
  { group: 'trade_strategy', name: 'Support / Resistance', color: '#3B82F6' },
  { group: 'trade_strategy', name: 'Moving Average', color: '#8B5CF6' },
  { group: 'trade_strategy', name: 'VWAP / ORB', color: '#F2B93B' },
  { group: 'trade_strategy', name: 'Price Action', color: '#16C5D8' },
  { group: 'trade_strategy', name: 'Option Buying', color: '#F26B3A' },
  { group: 'trade_strategy', name: 'Option Selling', color: '#EC4899' },
  { group: 'trade_strategy', name: 'Pullback / Retest', color: '#14B8A6' },
  // Indian Brokers
  { group: 'trade_broker', name: 'Zerodha', color: '#3B82F6' },
  { group: 'trade_broker', name: 'Groww', color: '#3DDC97' },
  { group: 'trade_broker', name: 'Angel One', color: '#F26B3A' },
  { group: 'trade_broker', name: 'Upstox', color: '#8B5CF6' },
  { group: 'trade_broker', name: 'Dhan', color: '#16C5D8' },
  { group: 'trade_broker', name: 'ICICI Direct', color: '#F2B93B' },
];

export async function seedDefaultMastersForUser(userId) {
  const [existingCats, existingModes, existingClasses, existingMasters] = await Promise.all([
    Category.find({ user: userId }).select('name type').lean(),
    PaymentMode.find({ user: userId }).select('name').lean(),
    AssetClass.find({ user: userId }).select('name').lean(),
    MasterOption.find({ user: userId }).select('group name').lean(),
  ]);

  const catKeys = new Set(existingCats.map((c) => `${c.type}:${c.name.toLowerCase()}`));
  const modeKeys = new Set(existingModes.map((m) => m.name.toLowerCase()));
  const classKeys = new Set(existingClasses.map((a) => a.name.toLowerCase()));
  const masterKeys = new Set(existingMasters.map((m) => `${m.group}:${m.name.toLowerCase()}`));

  const newCats = DEFAULT_CATEGORIES
    .filter((c) => !catKeys.has(`${c.type}:${c.name.toLowerCase()}`))
    .map((c) => ({ ...c, user: userId }));

  const newModes = DEFAULT_PAYMENT_MODES
    .filter((m) => !modeKeys.has(m.name.toLowerCase()))
    .map((m) => ({ ...m, user: userId }));

  const newClasses = DEFAULT_ASSET_CLASSES
    .filter((a) => !classKeys.has(a.name.toLowerCase()))
    .map((a) => ({ ...a, user: userId }));

  const newMasters = DEFAULT_MASTER_OPTIONS
    .filter((m) => !masterKeys.has(`${m.group}:${m.name.toLowerCase()}`))
    .map((m) => ({ ...m, user: userId }));

  await Promise.all([
    newCats.length ? Category.insertMany(newCats) : null,
    newModes.length ? PaymentMode.insertMany(newModes) : null,
    newClasses.length ? AssetClass.insertMany(newClasses) : null,
    newMasters.length ? MasterOption.insertMany(newMasters) : null,
  ]);

  return {
    categoriesAdded: newCats.length,
    paymentModesAdded: newModes.length,
    assetClassesAdded: newClasses.length,
    masterOptionsAdded: newMasters.length,
  };
}
