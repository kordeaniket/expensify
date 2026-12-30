import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/auth.routes.js';
import transactionRoutes from './routes/transaction.routes.js';
import cardRoutes from './routes/card.routes.js';
import insightRoutes from './routes/insight.routes.js';
import categoryRoutes from './routes/category.routes.js';
import paymentModeRoutes from './routes/paymentMode.routes.js';
import assetClassRoutes from './routes/assetClass.routes.js';
import assetRoutes from './routes/asset.routes.js';
import savingsGoalRoutes from './routes/savingsGoal.routes.js';
import dailyPlanRoutes from './routes/dailyPlan.routes.js';
import visitedPlaceRoutes from './routes/visitedPlace.routes.js';
import bookRoutes from './routes/book.routes.js';
import masterOptionRoutes from './routes/masterOption.routes.js';
import backupRoutes from './routes/backup.routes.js';
import loanClientRoutes from './routes/loanClient.routes.js';
import documentRoutes from './routes/document.routes.js';
import dietRoutes from './routes/diet.routes.js';
import tradeRoutes from './routes/trade.routes.js';
import yearlySummaryRoutes from './routes/yearlySummary.routes.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(compression({ threshold: 512 }));
app.use(express.json({ limit: '4mb' }));
if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}
app.use(rateLimit({ windowMs: 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.use(async (req, res, next) => {
  await connectDB();
  next();
});
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/payment-modes', paymentModeRoutes);
app.use('/api/asset-classes', assetClassRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/savings-goals', savingsGoalRoutes);
app.use('/api/daily-plans', dailyPlanRoutes);
app.use('/api/visited-places', visitedPlaceRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/masters', masterOptionRoutes);
app.use('/api/backup', backupRoutes);
app.use('/api/loans', loanClientRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api/yearly-history', yearlySummaryRoutes);

app.use(notFound);
app.use(errorHandler);

if (!process.env.VERCEL) {
  connectDB()
    .then(() => app.listen(process.env.PORT || 5000, () => console.log('API running')))
    .catch((e) => { console.error(e.message); process.exit(1); });
}

export default app;
