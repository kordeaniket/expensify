import mongoose from 'mongoose';
import Document from '../models/Document.js';
import asyncHandler from '../utils/asyncHandler.js';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB raw file (Vercel body limit safe)

export const list = asyncHandler(async (req, res) => {
  const { scope, companyName, docType, search, pinned } = req.query;
  const filter = {
    user: req.userId,
    ...(scope && scope !== 'all' && { scope }),
    ...(companyName && companyName !== 'All' && { companyName }),
    ...(docType && docType !== 'All' && { docType }),
    ...(pinned === 'true' && { isPinned: true }),
  };

  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [
      { title: rx },
      { docType: rx },
      { docNumber: rx },
      { companyName: rx },
      { holderName: rx },
      { issuedBy: rx },
      { notes: rx },
    ];
  }

  const items = await Document.find(filter)
    .sort({ isPinned: -1, updatedAt: -1 })
    .lean();

  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const [stats] = await Document.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        totalDocs: { $sum: 1 },
        personalCount: { $sum: { $cond: [{ $eq: ['$scope', 'personal'] }, 1, 0] } },
        companyCount: { $sum: { $cond: [{ $eq: ['$scope', 'company'] }, 1, 0] } },
        pinnedCount: { $sum: { $cond: ['$isPinned', 1, 0] } },
        withFileCount: { $sum: { $cond: ['$hasFile', 1, 0] } },
      },
    },
  ]);

  const companies = await Document.distinct('companyName', {
    user: req.userId,
    scope: 'company',
    companyName: { $ne: '' },
  });

  res.json({
    totalDocs: stats?.totalDocs || 0,
    personalCount: stats?.personalCount || 0,
    companyCount: stats?.companyCount || 0,
    pinnedCount: stats?.pinnedCount || 0,
    withFileCount: stats?.withFileCount || 0,
    companies: companies.sort((a, b) => a.localeCompare(b)),
  });
});

export const getFile = asyncHandler(async (req, res) => {
  const doc = await Document.findOne({ _id: req.params.id, user: req.userId })
    .select('fileName fileMimeType fileSize fileData hasFile fileUrl')
    .lean();

  if (!doc) return res.status(404).json({ message: 'Document not found' });
  if (!doc.fileData) return res.status(404).json({ message: 'No attached file found' });

  res.json({
    fileName: doc.fileName,
    fileMimeType: doc.fileMimeType,
    fileSize: doc.fileSize,
    fileData: doc.fileData,
  });
});

export const create = asyncHandler(async (req, res) => {
  const docType = req.body.docType?.trim();
  const scope = req.body.scope === 'company' ? 'company' : 'personal';
  const companyName = scope === 'company' ? req.body.companyName?.trim() || '' : '';

  if (!docType) return res.status(400).json({ message: 'Document type is required' });
  if (scope === 'company' && !companyName) {
    return res.status(400).json({ message: 'Company name is required for company documents' });
  }

  let fileData = '';
  let fileName = '';
  let fileMimeType = '';
  let fileSize = 0;
  let hasFile = false;

  if (typeof req.body.fileData === 'string' && req.body.fileData.length > 0) {
    const approxBytes = Math.ceil((req.body.fileData.length * 3) / 4);
    if (approxBytes > MAX_FILE_BYTES) {
      return res.status(400).json({ message: 'Attached file must be 2 MB or smaller. Use a Google Drive link for larger files.' });
    }
    fileData = req.body.fileData;
    fileName = req.body.fileName?.trim() || `${docType}.bin`;
    fileMimeType = req.body.fileMimeType?.trim() || 'application/octet-stream';
    fileSize = Number(req.body.fileSize) || approxBytes;
    hasFile = true;
  }

  const doc = await Document.create({
    user: req.userId,
    scope,
    companyName,
    docType,
    title: req.body.title?.trim() || docType,
    docNumber: req.body.docNumber?.trim() || '',
    holderName: req.body.holderName?.trim() || '',
    issuedBy: req.body.issuedBy?.trim() || '',
    issueDate: req.body.issueDate?.trim() || '',
    expiryDate: req.body.expiryDate?.trim() || '',
    fileUrl: req.body.fileUrl?.trim() || '',
    fileName,
    fileMimeType,
    fileSize,
    fileData,
    hasFile,
    notes: req.body.notes?.trim() || '',
    color: req.body.color || (scope === 'company' ? '#8B5CF6' : '#3B82F6'),
    isPinned: Boolean(req.body.isPinned),
  });

  const safeDoc = doc.toObject();
  delete safeDoc.fileData;
  res.status(201).json(safeDoc);
});

export const update = asyncHandler(async (req, res) => {
  const doc = await Document.findOne({ _id: req.params.id, user: req.userId }).select('+fileData');
  if (!doc) return res.status(404).json({ message: 'Document not found' });

  const nextScope = req.body.scope === 'company' ? 'company' : req.body.scope === 'personal' ? 'personal' : doc.scope;
  doc.scope = nextScope;

  if (nextScope === 'company') {
    if (typeof req.body.companyName === 'string') {
      doc.companyName = req.body.companyName.trim();
    }
    if (!doc.companyName) {
      return res.status(400).json({ message: 'Company name is required for company documents' });
    }
  } else {
    doc.companyName = '';
  }

  if (typeof req.body.docType === 'string') doc.docType = req.body.docType.trim();
  if (typeof req.body.title === 'string') doc.title = req.body.title.trim() || doc.docType;
  if (typeof req.body.docNumber === 'string') doc.docNumber = req.body.docNumber.trim();
  if (typeof req.body.holderName === 'string') doc.holderName = req.body.holderName.trim();
  if (typeof req.body.issuedBy === 'string') doc.issuedBy = req.body.issuedBy.trim();
  if (typeof req.body.issueDate === 'string') doc.issueDate = req.body.issueDate.trim();
  if (typeof req.body.expiryDate === 'string') doc.expiryDate = req.body.expiryDate.trim();
  if (typeof req.body.fileUrl === 'string') doc.fileUrl = req.body.fileUrl.trim();
  if (typeof req.body.notes === 'string') doc.notes = req.body.notes.trim();
  if (req.body.color) doc.color = req.body.color;
  if (typeof req.body.isPinned === 'boolean') doc.isPinned = req.body.isPinned;

  if (req.body.removeFile) {
    doc.fileData = '';
    doc.fileName = '';
    doc.fileMimeType = '';
    doc.fileSize = 0;
    doc.hasFile = false;
  } else if (typeof req.body.fileData === 'string' && req.body.fileData.length > 0) {
    const approxBytes = Math.ceil((req.body.fileData.length * 3) / 4);
    if (approxBytes > MAX_FILE_BYTES) {
      return res.status(400).json({ message: 'Attached file must be 2 MB or smaller. Use a Google Drive link for larger files.' });
    }
    doc.fileData = req.body.fileData;
    doc.fileName = req.body.fileName?.trim() || `${doc.docType}.bin`;
    doc.fileMimeType = req.body.fileMimeType?.trim() || 'application/octet-stream';
    doc.fileSize = Number(req.body.fileSize) || approxBytes;
    doc.hasFile = true;
  }

  await doc.save();
  const safeDoc = doc.toObject();
  delete safeDoc.fileData;
  res.json(safeDoc);
});

export const togglePin = asyncHandler(async (req, res) => {
  const doc = await Document.findOne({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ message: 'Document not found' });
  doc.isPinned = !doc.isPinned;
  await doc.save();
  res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
  await Document.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
