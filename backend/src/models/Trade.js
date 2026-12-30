import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    symbol: { type: String, required: true, trim: true, uppercase: true, index: true },
    exchange: {
      type: String,
      enum: ['NSE', 'BSE', 'NFO', 'BFO', 'MCX'],
      default: 'NSE',
    },
    segment: {
      type: String,
      enum: ['Equity', 'Options', 'Futures', 'Commodity', 'Currency'],
      default: 'Equity',
      index: true,
    },
    tradeType: {
      type: String,
      enum: ['Intraday', 'Swing', 'Delivery', 'BTST', 'Positional', 'Scalping'],
      default: 'Intraday',
    },
    direction: {
      type: String,
      enum: ['BUY', 'SELL'],
      default: 'BUY',
      required: true,
    },
    status: {
      type: String,
      enum: ['Open', 'Closed'],
      default: 'Open',
      index: true,
    },
    isPaper: { type: Boolean, default: false, index: true },
    quantity: { type: Number, required: true, min: 0.0001 },
    entryPrice: { type: Number, required: true, min: 0 },
    exitPrice: { type: Number, default: 0, min: 0 },
    stopLoss: { type: Number, default: 0, min: 0 },
    targetPrice: { type: Number, default: 0, min: 0 },
    brokerage: { type: Number, default: 0, min: 0 },
    entryDate: { type: String, required: true, index: true }, // YYYY-MM-DD
    exitDate: { type: String, default: '' },
    strategy: { type: String, default: '', trim: true },
    broker: { type: String, default: '', trim: true },
    emotion: {
      type: String,
      enum: ['Disciplined', 'Confident', 'Neutral', 'FOMO', 'Revenge', 'Fearful', 'Greedy'],
      default: 'Disciplined',
    },
    mistake: { type: String, default: '', trim: true },
    setupNotes: { type: String, default: '', trim: true },
    // Computed fields for fast analytics
    investedValue: { type: Number, default: 0 },
    grossPnl: { type: Number, default: 0 },
    netPnl: { type: Number, default: 0 },
    roiPercent: { type: Number, default: 0 },
    riskReward: { type: Number, default: 0 },
  },
  { timestamps: true }
);

tradeSchema.index({ user: 1, entryDate: -1 });
tradeSchema.index({ user: 1, status: 1 });

export function computeTradeMetrics(doc) {
  const qty = Number(doc.quantity) || 0;
  const entry = Number(doc.entryPrice) || 0;
  const exit = Number(doc.exitPrice) || 0;
  const sl = Number(doc.stopLoss) || 0;
  const tgt = Number(doc.targetPrice) || 0;
  const brokerage = Number(doc.brokerage) || 0;
  const dir = doc.direction === 'SELL' ? 'SELL' : 'BUY';

  const investedValue = +(entry * qty).toFixed(2);
  let grossPnl = 0;
  let netPnl = 0;
  let roiPercent = 0;

  if (doc.status === 'Closed' && exit >= 0) {
    grossPnl = +((dir === 'BUY' ? exit - entry : entry - exit) * qty).toFixed(2);
    netPnl = +(grossPnl - brokerage).toFixed(2);
    roiPercent = investedValue > 0 ? +((netPnl / investedValue) * 100).toFixed(2) : 0;
  }

  let riskReward = 0;
  if (sl > 0 && tgt > 0 && entry > 0) {
    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tgt - entry);
    if (risk > 0) riskReward = +(reward / risk).toFixed(2);
  }

  return { investedValue, grossPnl, netPnl, roiPercent, riskReward };
}

export default mongoose.model('Trade', tradeSchema);
