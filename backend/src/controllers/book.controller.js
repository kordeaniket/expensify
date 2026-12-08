import mongoose from 'mongoose';
import Book from '../models/Book.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { status, genre, favorite, search } = req.query;
  const filter = {
    user: req.userId,
    ...(status && status !== 'All' && { status }),
    ...(genre && genre !== 'All' && { genre }),
    ...(favorite === 'true' && { isFavorite: true }),
  };

  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: rx }, { author: rx }, { notes: rx }, { genre: rx }];
  }

  const items = await Book.find(filter).sort({ updatedAt: -1 }).lean();
  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const [stats] = await Book.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        totalBooks: { $sum: 1 },
        readingCount: { $sum: { $cond: [{ $eq: ['$status', 'Reading'] }, 1, 0] } },
        completedCount: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        wantToReadCount: { $sum: { $cond: [{ $eq: ['$status', 'Want to Read'] }, 1, 0] } },
        totalPagesRead: { $sum: '$currentPage' },
      },
    },
  ]);

  res.json({
    totalBooks: stats?.totalBooks || 0,
    readingCount: stats?.readingCount || 0,
    completedCount: stats?.completedCount || 0,
    wantToReadCount: stats?.wantToReadCount || 0,
    totalPagesRead: stats?.totalPagesRead || 0,
  });
});

export const create = asyncHandler(async (req, res) => {
  const title = req.body.title?.trim();
  if (!title) return res.status(400).json({ message: 'Book title is required' });

  const totalPages = Math.max(0, Number(req.body.totalPages) || 0);
  const currentPage = Math.max(0, Number(req.body.currentPage) || 0);
  const clampedPage = totalPages > 0 ? Math.min(totalPages, currentPage) : currentPage;
  const status =
    totalPages > 0 && clampedPage >= totalPages ? 'Completed' : req.body.status || 'Reading';

  const book = await Book.create({
    user: req.userId,
    title,
    author: req.body.author?.trim() || '',
    genre: req.body.genre?.trim() || 'Finance',
    status,
    totalPages,
    currentPage: clampedPage,
    rating: Math.min(5, Math.max(1, Number(req.body.rating) || 5)),
    price: Math.max(0, Number(req.body.price) || 0),
    isFavorite: Boolean(req.body.isFavorite),
    color: req.body.color || '#EC4899',
    notes: req.body.notes?.trim() || '',
  });
  res.status(201).json(book);
});

export const update = asyncHandler(async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (typeof req.body.title === 'string') book.title = req.body.title.trim();
  if (typeof req.body.author === 'string') book.author = req.body.author.trim();
  if (typeof req.body.genre === 'string') book.genre = req.body.genre.trim();
  if (typeof req.body.notes === 'string') book.notes = req.body.notes.trim();
  if (req.body.color) book.color = req.body.color;
  if (req.body.rating !== undefined) book.rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
  if (req.body.price !== undefined) book.price = Math.max(0, Number(req.body.price) || 0);
  if (req.body.totalPages !== undefined) book.totalPages = Math.max(0, Number(req.body.totalPages) || 0);
  if (req.body.currentPage !== undefined) book.currentPage = Math.max(0, Number(req.body.currentPage) || 0);
  if (book.totalPages > 0 && book.currentPage > book.totalPages) book.currentPage = book.totalPages;

  if (book.totalPages > 0 && book.currentPage >= book.totalPages) {
    book.status = 'Completed';
  } else if (req.body.status) {
    book.status = req.body.status;
  }

  await book.save();
  res.json(book);
});

export const updateProgress = asyncHandler(async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: 'Book not found' });

  const nextPage = Math.max(0, Number(req.body.currentPage) || 0);
  book.currentPage = book.totalPages > 0 ? Math.min(book.totalPages, nextPage) : nextPage;
  if (book.totalPages > 0 && book.currentPage >= book.totalPages) {
    book.status = 'Completed';
  } else if (book.currentPage > 0 && book.status === 'Want to Read') {
    book.status = 'Reading';
  }
  await book.save();
  res.json(book);
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: 'Book not found' });
  book.isFavorite = !book.isFavorite;
  await book.save();
  res.json(book);
});

export const remove = asyncHandler(async (req, res) => {
  await Book.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
