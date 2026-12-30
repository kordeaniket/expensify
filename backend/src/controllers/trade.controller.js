import Trade, { computeTradeMetrics } from '../models/Trade.js';
import asyncHandler from '../utils/asyncHandler.js';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function getPeriodStart(period) {
  const now = new Date();
  if (period === 'today') return todayIso();
  if (period === 'week') {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    return d.toISOString().slice(0, 10);
  }
  if (period === 'month') {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    return d.toISOString().slice(0, 10);
  }
  if (period === 'year') {
    return `${now.getFullYear()}-01-01`;
  }
  return '';
}

function buildFilter(userId, query) {
  const { status, segment, tradeType, direction, strategy, broker, search, period, isPaper } = query;
  const filter = { user: userId };

  if (isPaper === 'true') filter.isPaper = true;
  else if (isPaper === 'false') filter.isPaper = { $ne: true };

  if (status && status !== 'All') filter.status = status;
  if (segment && segment !== 'All') filter.segment = segment;
  if (tradeType && tradeType !== 'All') filter.tradeType = tradeType;
  if (direction && direction !== 'All') filter.direction = direction;
  if (strategy && strategy !== 'All') filter.strategy = strategy;
  if (broker && broker !== 'All') filter.broker = broker;

  const startDate = getPeriodStart(period);
  if (startDate) {
    filter.entryDate = { $gte: startDate };
  }

  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [
      { symbol: rx },
      { strategy: rx },
      { broker: rx },
      { mistake: rx },
      { setupNotes: rx },
    ];
  }

  return filter;
}

export const list = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.userId, req.query);
  const items = await Trade.find(filter).sort({ entryDate: -1, createdAt: -1 }).lean();
  res.json(items);
});

export const analytics = asyncHandler(async (req, res) => {
  const period = req.query.period || 'all';
  const isPaper = req.query.isPaper;
  const startDate = getPeriodStart(period);
  const filter = {
    user: req.userId,
    ...(isPaper === 'true' ? { isPaper: true } : isPaper === 'false' ? { isPaper: { $ne: true } } : {}),
    ...(startDate && { entryDate: { $gte: startDate } }),
  };

  const trades = await Trade.find(filter).sort({ exitDate: 1, entryDate: 1, createdAt: 1 }).lean();
  const openList = trades.filter((t) => t.status === 'Open');
  const closedList = trades.filter((t) => t.status === 'Closed');

  const wins = closedList.filter((t) => (t.netPnl || 0) > 0);
  const losses = closedList.filter((t) => (t.netPnl || 0) < 0);
  const breakeven = closedList.filter((t) => (t.netPnl || 0) === 0);

  const grossPnl = +closedList.reduce((s, t) => s + (t.grossPnl || 0), 0).toFixed(2);
  const totalBrokerage = +trades.reduce((s, t) => s + (t.brokerage || 0), 0).toFixed(2);
  const netPnl = +closedList.reduce((s, t) => s + (t.netPnl || 0), 0).toFixed(2);
  const openCapital = +openList.reduce((s, t) => s + (t.investedValue || 0), 0).toFixed(2);

  const totalWinAmt = wins.reduce((s, t) => s + (t.netPnl || 0), 0);
  const totalLossAmt = Math.abs(losses.reduce((s, t) => s + (t.netPnl || 0), 0));

  const winRate = closedList.length > 0 ? +((wins.length / closedList.length) * 100).toFixed(1) : 0;
  const avgWin = wins.length > 0 ? +(totalWinAmt / wins.length).toFixed(2) : 0;
  const avgLoss = losses.length > 0 ? +(totalLossAmt / losses.length).toFixed(2) : 0;
  const largestWin = wins.length > 0 ? +Math.max(...wins.map((t) => t.netPnl || 0)).toFixed(2) : 0;
  const largestLoss = losses.length > 0 ? +Math.min(...losses.map((t) => t.netPnl || 0)).toFixed(2) : 0;
  const profitFactor = totalLossAmt > 0 ? +(totalWinAmt / totalLossAmt).toFixed(2) : totalWinAmt > 0 ? 99.9 : 0;
  const expectancy =
    closedList.length > 0
      ? +(((wins.length / closedList.length) * avgWin) - ((losses.length / closedList.length) * avgLoss)).toFixed(2)
      : 0;

  // Group helper
  const groupStats = (keyFn) => {
    const map = {};
    closedList.forEach((t) => {
      const k = keyFn(t) || 'Unspecified';
      if (!map[k]) map[k] = { key: k, count: 0, wins: 0, netPnl: 0 };
      map[k].count += 1;
      if ((t.netPnl || 0) > 0) map[k].wins += 1;
      map[k].netPnl = +(map[k].netPnl + (t.netPnl || 0)).toFixed(2);
    });
    return Object.values(map)
      .map((g) => ({
        ...g,
        winRate: g.count > 0 ? +((g.wins / g.count) * 100).toFixed(1) : 0,
      }))
      .sort((a, b) => b.netPnl - a.netPnl);
  };

  const segmentBreakdown = groupStats((t) => t.segment);
  const strategyBreakdown = groupStats((t) => t.strategy || 'No Strategy');
  const tradeTypeBreakdown = groupStats((t) => t.tradeType);
  const emotionBreakdown = groupStats((t) => t.emotion || 'Disciplined');
  const symbolBreakdown = groupStats((t) => t.symbol);

  const bestSymbol = symbolBreakdown.length > 0 && symbolBreakdown[0].netPnl > 0 ? symbolBreakdown[0] : null;
  const worstSymbol =
    symbolBreakdown.length > 0 && symbolBreakdown[symbolBreakdown.length - 1].netPnl < 0
      ? symbolBreakdown[symbolBreakdown.length - 1]
      : null;

  // Cumulative equity curve
  let running = 0;
  const equityCurve = closedList.map((t) => {
    running = +(running + (t.netPnl || 0)).toFixed(2);
    return {
      date: t.exitDate || t.entryDate,
      symbol: t.symbol,
      pnl: running,
    };
  });

  res.json({
    period,
    totalTrades: trades.length,
    openTrades: openList.length,
    closedTrades: closedList.length,
    winningTrades: wins.length,
    losingTrades: losses.length,
    breakevenTrades: breakeven.length,
    winRate,
    grossPnl,
    totalBrokerage,
    netPnl,
    openCapital,
    avgWin,
    avgLoss,
    largestWin,
    largestLoss,
    profitFactor,
    expectancy,
    bestSymbol,
    worstSymbol,
    segmentBreakdown,
    strategyBreakdown,
    tradeTypeBreakdown,
    emotionBreakdown,
    symbolBreakdown: symbolBreakdown.slice(0, 8),
    equityCurve,
  });
});

export const create = asyncHandler(async (req, res) => {
  const symbol = req.body.symbol?.trim().toUpperCase();
  const quantity = Number(req.body.quantity) || 0;
  const entryPrice = Number(req.body.entryPrice) || 0;

  if (!symbol) return res.status(400).json({ message: 'Stock / contract symbol is required' });
  if (quantity <= 0) return res.status(400).json({ message: 'Quantity must be greater than 0' });
  if (entryPrice < 0) return res.status(400).json({ message: 'Entry price cannot be negative' });

  const exitPrice = Number(req.body.exitPrice) || 0;
  const status = req.body.status === 'Closed' || exitPrice > 0 ? 'Closed' : 'Open';
  const entryDate = req.body.entryDate?.trim() || todayIso();
  const exitDate = status === 'Closed' ? req.body.exitDate?.trim() || entryDate : '';

  const base = {
    user: req.userId,
    symbol,
    exchange: req.body.exchange || 'NSE',
    segment: req.body.segment || 'Equity',
    tradeType: req.body.tradeType || 'Intraday',
    direction: req.body.direction === 'SELL' ? 'SELL' : 'BUY',
    status,
    isPaper: Boolean(req.body.isPaper),
    quantity,
    entryPrice,
    exitPrice: status === 'Closed' ? exitPrice : 0,
    stopLoss: Math.max(0, Number(req.body.stopLoss) || 0),
    targetPrice: Math.max(0, Number(req.body.targetPrice) || 0),
    brokerage: Math.max(0, Number(req.body.brokerage) || 0),
    entryDate,
    exitDate,
    strategy: req.body.strategy?.trim() || '',
    broker: req.body.broker?.trim() || '',
    emotion: req.body.emotion || 'Disciplined',
    mistake: req.body.mistake?.trim() || '',
    setupNotes: req.body.setupNotes?.trim() || '',
  };

  const metrics = computeTradeMetrics(base);
  const trade = await Trade.create({ ...base, ...metrics });
  res.status(201).json(trade);
});

export const update = asyncHandler(async (req, res) => {
  const trade = await Trade.findOne({ _id: req.params.id, user: req.userId });
  if (!trade) return res.status(404).json({ message: 'Trade not found' });

  if (typeof req.body.symbol === 'string' && req.body.symbol.trim()) {
    trade.symbol = req.body.symbol.trim().toUpperCase();
  }
  if (req.body.exchange) trade.exchange = req.body.exchange;
  if (req.body.segment) trade.segment = req.body.segment;
  if (req.body.tradeType) trade.tradeType = req.body.tradeType;
  if (req.body.direction) trade.direction = req.body.direction === 'SELL' ? 'SELL' : 'BUY';
  if (typeof req.body.isPaper === 'boolean') trade.isPaper = req.body.isPaper;
  if (req.body.quantity !== undefined) trade.quantity = Math.max(0.0001, Number(req.body.quantity) || trade.quantity);
  if (req.body.entryPrice !== undefined) trade.entryPrice = Math.max(0, Number(req.body.entryPrice) || 0);
  if (req.body.exitPrice !== undefined) trade.exitPrice = Math.max(0, Number(req.body.exitPrice) || 0);
  if (req.body.stopLoss !== undefined) trade.stopLoss = Math.max(0, Number(req.body.stopLoss) || 0);
  if (req.body.targetPrice !== undefined) trade.targetPrice = Math.max(0, Number(req.body.targetPrice) || 0);
  if (req.body.brokerage !== undefined) trade.brokerage = Math.max(0, Number(req.body.brokerage) || 0);
  if (typeof req.body.entryDate === 'string' && req.body.entryDate.trim()) {
    trade.entryDate = req.body.entryDate.trim();
  }
  if (typeof req.body.exitDate === 'string') trade.exitDate = req.body.exitDate.trim();
  if (typeof req.body.strategy === 'string') trade.strategy = req.body.strategy.trim();
  if (typeof req.body.broker === 'string') trade.broker = req.body.broker.trim();
  if (req.body.emotion) trade.emotion = req.body.emotion;
  if (typeof req.body.mistake === 'string') trade.mistake = req.body.mistake.trim();
  if (typeof req.body.setupNotes === 'string') trade.setupNotes = req.body.setupNotes.trim();

  if (req.body.status === 'Open') {
    trade.status = 'Open';
    trade.exitPrice = 0;
    trade.exitDate = '';
  } else if (req.body.status === 'Closed' || trade.exitPrice > 0) {
    trade.status = 'Closed';
    if (!trade.exitDate) trade.exitDate = trade.entryDate || todayIso();
  }

  Object.assign(trade, computeTradeMetrics(trade));
  await trade.save();
  res.json(trade);
});

export const closeTrade = asyncHandler(async (req, res) => {
  const trade = await Trade.findOne({ _id: req.params.id, user: req.userId });
  if (!trade) return res.status(404).json({ message: 'Trade not found' });

  const exitPrice = Number(req.body.exitPrice);
  if (Number.isNaN(exitPrice) || exitPrice < 0) {
    return res.status(400).json({ message: 'Valid exit price is required' });
  }

  trade.status = 'Closed';
  trade.exitPrice = exitPrice;
  trade.exitDate = req.body.exitDate?.trim() || todayIso();
  if (req.body.brokerage !== undefined) {
    trade.brokerage = Math.max(0, Number(req.body.brokerage) || 0);
  }
  if (typeof req.body.mistake === 'string') trade.mistake = req.body.mistake.trim();
  if (typeof req.body.setupNotes === 'string') trade.setupNotes = req.body.setupNotes.trim();

  Object.assign(trade, computeTradeMetrics(trade));
  await trade.save();
  res.json(trade);
});

export const remove = asyncHandler(async (req, res) => {
  await Trade.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
