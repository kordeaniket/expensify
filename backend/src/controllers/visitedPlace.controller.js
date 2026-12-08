import mongoose from 'mongoose';
import VisitedPlace from '../models/VisitedPlace.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { category, favorite, search } = req.query;
  const filter = {
    user: req.userId,
    ...(category && category !== 'All' && { category }),
    ...(favorite === 'true' && { isFavorite: true }),
  };

  if (search?.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: rx }, { city: rx }, { country: rx }, { notes: rx }];
  }

  const items = await VisitedPlace.find(filter).sort({ visitDate: -1, createdAt: -1 }).lean();
  res.json(items);
});

export const summary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);
  const [stats] = await VisitedPlace.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        totalPlaces: { $sum: 1 },
        favoritesCount: { $sum: { $cond: ['$isFavorite', 1, 0] } },
        totalSpent: { $sum: '$amountSpent' },
        avgRating: { $avg: '$rating' },
        countries: { $addToSet: '$country' },
      },
    },
  ]);

  res.json({
    totalPlaces: stats?.totalPlaces || 0,
    favoritesCount: stats?.favoritesCount || 0,
    totalSpent: stats?.totalSpent || 0,
    avgRating: stats?.avgRating ? Number(stats.avgRating.toFixed(1)) : 0,
    countriesCount: stats?.countries?.filter(Boolean).length || 0,
  });
});

export const create = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: 'Place name is required' });

  const place = await VisitedPlace.create({
    user: req.userId,
    name,
    city: req.body.city?.trim() || '',
    country: req.body.country?.trim() || 'India',
    category: req.body.category?.trim() || 'Vacation',
    visitDate: req.body.visitDate || new Date(),
    rating: Math.min(5, Math.max(1, Number(req.body.rating) || 5)),
    amountSpent: Math.max(0, Number(req.body.amountSpent) || 0),
    isFavorite: Boolean(req.body.isFavorite),
    highlights: Array.isArray(req.body.highlights)
      ? req.body.highlights.map((h) => h.trim()).filter(Boolean)
      : [],
    notes: req.body.notes?.trim() || '',
  });
  res.status(201).json(place);
});

export const update = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (typeof payload.name === 'string') payload.name = payload.name.trim();
  if (typeof payload.city === 'string') payload.city = payload.city.trim();
  if (typeof payload.country === 'string') payload.country = payload.country.trim();
  if (typeof payload.notes === 'string') payload.notes = payload.notes.trim();
  if (payload.rating !== undefined) payload.rating = Math.min(5, Math.max(1, Number(payload.rating) || 5));
  if (payload.amountSpent !== undefined) payload.amountSpent = Math.max(0, Number(payload.amountSpent) || 0);
  if (Array.isArray(payload.highlights)) {
    payload.highlights = payload.highlights.map((h) => h.trim()).filter(Boolean);
  }

  const place = await VisitedPlace.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    payload,
    { new: true, runValidators: true }
  );
  if (!place) return res.status(404).json({ message: 'Visited place not found' });
  res.json(place);
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const place = await VisitedPlace.findOne({ _id: req.params.id, user: req.userId });
  if (!place) return res.status(404).json({ message: 'Visited place not found' });
  place.isFavorite = !place.isFavorite;
  await place.save();
  res.json(place);
});

export const remove = asyncHandler(async (req, res) => {
  await VisitedPlace.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ success: true });
});
