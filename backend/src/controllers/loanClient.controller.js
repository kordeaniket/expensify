import LoanClient from '../models/LoanClient.js';
import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';

const computeMetrics = (doc) => {
  const ledger = doc.ledger || [];
  let totalPrincipalGiven = 0;
  let totalPrincipalReturned = 0;
  let totalInterestEarned = 0;

  for (const e of ledger) {
    if (e.entryType === 'principal_given') totalPrincipalGiven += e.amount;
    else if (e.entryType === 'principal_received') totalPrincipalReturned += e.amount;
    else if (e.entryType === 'interest_received') totalInterestEarned += e.amount;
  }

  if (totalPrincipalGiven === 0 && doc.principalGiven > 0) {
    totalPrincipalGiven = doc.principalGiven;
  }

  const pendingPrincipal = Math.max(0, totalPrincipalGiven - totalPrincipalReturned);

  const start = doc.startDate ? new Date(doc.startDate) : new Date(doc.createdAt || Date.now());
  const daysElapsed = Math.max(0, (Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
  const rate = Number(doc.interestRate) || 0;

  const accruedInterest =
    doc.rateType === 'yearly'
      ? pendingPrincipal * (rate / 100) * (daysElapsed / 365)
      : pendingPrincipal * (rate / 100) * (daysElapsed / 30);

  const pendingInterest =
    doc.status === 'Settled' ? 0 : Math.max(0, Math.round(accruedInterest) - totalInterestEarned);

  const monthlyInterestAmount = Math.round(
    pendingPrincipal * (doc.rateType === 'yearly' ? rate / 12 / 100 : rate / 100)
  );

  // This month interest status
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();
  let thisMonthInterestPaid = 0;
  let thisMonthInterestPaidDate = null;
  let lastInterestPaidDate = null;

  for (const e of ledger) {
    if (e.entryType !== 'interest_received') continue;
    const d = e.date ? new Date(e.date) : null;
    if (d && !Number.isNaN(d.getTime())) {
      if (!lastInterestPaidDate || d > lastInterestPaidDate) {
        lastInterestPaidDate = d;
      }
      if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
        thisMonthInterestPaid += Number(e.amount) || 0;
        if (!thisMonthInterestPaidDate || d > thisMonthInterestPaidDate) {
          thisMonthInterestPaidDate = d;
        }
      }
    }
  }

  return {
    totalPrincipalGiven,
    totalPrincipalReturned,
    pendingPrincipal,
    totalInterestEarned,
    pendingInterest,
    monthlyInterestAmount,
    totalPending: pendingPrincipal + pendingInterest,
    isThisMonthInterestPaid: thisMonthInterestPaid > 0,
    thisMonthInterestPaid,
    thisMonthInterestPaidDate,
    lastInterestPaidDate,
  };
};

export const list = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {
    user: req.userId,
    ...(status && status !== 'All' && { status }),
  };

  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ clientName: rx }, { mobile: rx }, { address: rx }, { notes: rx }];
  }

  const docs = await LoanClient.find(filter).sort({ updatedAt: -1 }).lean();
  const enriched = docs.map((d) => ({ ...d, ...computeMetrics(d) }));
  res.json(enriched);
});

export const summary = asyncHandler(async (req, res) => {
  const docs = await LoanClient.find({ user: req.userId }).lean();
  let totalMoneyGiven = 0;
  let totalPrincipalReturned = 0;
  let pendingPrincipal = 0;
  let totalInterestEarned = 0;
  let pendingInterest = 0;
  let activeClients = 0;
  let settledClients = 0;

  for (const d of docs) {
    const m = computeMetrics(d);
    totalMoneyGiven += m.totalPrincipalGiven;
    totalPrincipalReturned += m.totalPrincipalReturned;
    pendingPrincipal += m.pendingPrincipal;
    totalInterestEarned += m.totalInterestEarned;
    pendingInterest += m.pendingInterest;
    if (d.status === 'Settled') settledClients += 1;
    else activeClients += 1;
  }

  res.json({
    totalClients: docs.length,
    activeClients,
    settledClients,
    totalMoneyGiven,
    totalPrincipalReturned,
    pendingPrincipal,
    totalInterestEarned,
    pendingInterest,
    totalPending: pendingPrincipal + pendingInterest,
  });
});

export const create = asyncHandler(async (req, res) => {
  const clientName = req.body.clientName?.trim();
  const principalGiven = Number(req.body.principalGiven);
  const interestRate = Number(req.body.interestRate);

  if (!clientName) return res.status(400).json({ message: 'Client name is required' });
  if (!principalGiven || principalGiven <= 0) {
    return res.status(400).json({ message: 'Valid principal amount is required' });
  }
  if (Number.isNaN(interestRate) || interestRate < 0) {
    return res.status(400).json({ message: 'Valid interest rate is required' });
  }

  const startDate = req.body.startDate || new Date();
  const doc = await LoanClient.create({
    user: req.userId,
    clientName,
    mobile: req.body.mobile?.trim() || '',
    address: req.body.address?.trim() || '',
    principalGiven,
    interestRate,
    rateType: req.body.rateType === 'yearly' ? 'yearly' : 'monthly',
    startDate,
    dueDate: req.body.dueDate || undefined,
    notes: req.body.notes?.trim() || '',
    status: 'Active',
    ledger: [
      {
        entryType: 'principal_given',
        amount: principalGiven,
        date: startDate,
        paymentMode: req.body.paymentMode || 'Cash',
        note: 'Initial loan given',
      },
    ],
  });

  const plain = doc.toObject();
  res.status(201).json({ ...plain, ...computeMetrics(plain) });
});

export const update = asyncHandler(async (req, res) => {
  const doc = await LoanClient.findOne({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ message: 'Client not found' });

  if (typeof req.body.clientName === 'string') {
    const trimmed = req.body.clientName.trim();
    if (!trimmed) return res.status(400).json({ message: 'Client name is required' });
    doc.clientName = trimmed;
  }
  if (typeof req.body.mobile === 'string') doc.mobile = req.body.mobile.trim();
  if (typeof req.body.address === 'string') doc.address = req.body.address.trim();
  if (typeof req.body.notes === 'string') doc.notes = req.body.notes.trim();
  if (req.body.interestRate !== undefined && !Number.isNaN(Number(req.body.interestRate))) {
    doc.interestRate = Math.max(0, Number(req.body.interestRate));
  }
  if (req.body.rateType === 'monthly' || req.body.rateType === 'yearly') {
    doc.rateType = req.body.rateType;
  }
  if (req.body.startDate) doc.startDate = req.body.startDate;
  if (req.body.dueDate !== undefined) doc.dueDate = req.body.dueDate || undefined;
  if (req.body.status === 'Active' || req.body.status === 'Settled') {
    doc.status = req.body.status;
  }

  if (req.body.principalGiven !== undefined && !Number.isNaN(Number(req.body.principalGiven))) {
    const nextPrincipal = Number(req.body.principalGiven);
    if (nextPrincipal > 0) {
      const givenEntries = doc.ledger.filter((e) => e.entryType === 'principal_given');
      if (givenEntries.length === 1) {
        givenEntries[0].amount = nextPrincipal;
      }
      doc.principalGiven = nextPrincipal;
    }
  }

  await doc.save();
  const plain = doc.toObject();
  res.json({ ...plain, ...computeMetrics(plain) });
});

export const addLedgerEntry = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount);
  const interestAmount = Number(req.body.interestAmount) || 0;
  const entryType = req.body.entryType;
  if (!['principal_given', 'interest_received', 'principal_received'].includes(entryType)) {
    return res.status(400).json({ message: 'Invalid ledger entry type' });
  }
  if ((!amount || amount <= 0) && !(entryType === 'principal_received' && interestAmount > 0)) {
    return res.status(400).json({ message: 'Valid amount is required' });
  }

  const doc = await LoanClient.findOne({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ message: 'Client not found' });

  const entryDate = req.body.date || new Date();
  const mode = req.body.paymentMode || 'Cash';
  const note = req.body.note?.trim() || '';

  const pushWithOptionalTxn = async (type, amt, customNote) => {
    let transactionId;
    if (req.body.recordTransaction) {
      const isGiven = type === 'principal_given';
      const txnType = isGiven ? 'expense' : 'income';
      const txnCategory =
        type === 'interest_received'
          ? 'Interest Income'
          : type === 'principal_received'
            ? 'Loan Repayment'
            : 'Loan Given';
      const txnTitle =
        type === 'interest_received'
          ? `Interest from ${doc.clientName}`
          : type === 'principal_received'
            ? `Repayment from ${doc.clientName}`
            : `Loan to ${doc.clientName}`;

      const createdTxn = await Transaction.create({
        user: req.userId,
        title: txnTitle,
        amount: amt,
        type: txnType,
        category: txnCategory,
        paymentMode: mode,
        receivedIn: mode,
        date: entryDate,
        note: customNote,
      });
      transactionId = createdTxn._id;
    }

    doc.ledger.unshift({
      entryType: type,
      amount: amt,
      date: entryDate,
      paymentMode: mode,
      note: customNote,
      transactionId,
    });
  };

  if (amount > 0) {
    await pushWithOptionalTxn(entryType, amount, note);
  }
  if (entryType === 'principal_received' && interestAmount > 0) {
    await pushWithOptionalTxn(
      'interest_received',
      interestAmount,
      note || 'Interest collected with principal'
    );
  }

  const metrics = computeMetrics(doc.toObject());
  doc.principalGiven = metrics.totalPrincipalGiven;
  doc.status = metrics.pendingPrincipal === 0 ? 'Settled' : 'Active';

  await doc.save();
  const plain = doc.toObject();
  res.status(201).json({ ...plain, ...computeMetrics(plain) });
});

export const removeLedgerEntry = asyncHandler(async (req, res) => {
  const doc = await LoanClient.findOne({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ message: 'Client not found' });

  const target = doc.ledger.find((e) => String(e._id) === req.params.entryId);
  if (target?.transactionId) {
    await Transaction.deleteOne({ _id: target.transactionId, user: req.userId });
  }

  doc.ledger = doc.ledger.filter((e) => String(e._id) !== req.params.entryId);
  const metrics = computeMetrics(doc.toObject());
  doc.principalGiven = metrics.totalPrincipalGiven;
  doc.status = metrics.pendingPrincipal === 0 && doc.ledger.length > 0 ? 'Settled' : 'Active';

  await doc.save();
  const plain = doc.toObject();
  res.json({ ...plain, ...computeMetrics(plain) });
});

export const remove = asyncHandler(async (req, res) => {
  await LoanClient.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
