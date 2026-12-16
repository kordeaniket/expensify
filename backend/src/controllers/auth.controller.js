import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import { seedDefaultMastersForUser } from '../utils/seedMasters.js';

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

const normalizeMobile = (m = '') => m.replace(/[\s-]+/g, '').trim();

export const register = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const mobile = normalizeMobile(req.body.mobile);
  const password = req.body.password;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }
  if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already used' });
  if (mobile && (await User.findOne({ $or: [{ mobile }, { 'familyMembers.mobile': mobile }] }))) {
    return res.status(400).json({ message: 'Mobile number already registered' });
  }

  const familyMembers = Array.isArray(req.body.familyMembers)
    ? req.body.familyMembers
        .map((m) => ({ name: m.name?.trim(), mobile: normalizeMobile(m.mobile) }))
        .filter((m) => m.name && m.mobile)
    : [];

  const user = await User.create({ name, email, mobile, password, familyMembers });
  await seedDefaultMastersForUser(user._id);
  res.status(201).json({
    token: sign(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      familyMembers: user.familyMembers,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const rawIdentifier = (req.body.identifier || req.body.email || req.body.mobile || '').trim();
  const password = req.body.password;

  if (!rawIdentifier || !password) {
    return res.status(400).json({ message: 'Email/mobile and password are required' });
  }

  const normalized = normalizeMobile(rawIdentifier);
  const emailGuess = rawIdentifier.toLowerCase();

  const user = await User.findOne({
    $or: [
      { email: emailGuess },
      { mobile: normalized },
      { 'familyMembers.mobile': normalized },
    ],
  }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const catCount = await Category.countDocuments({ user: user._id });
  if (catCount === 0) {
    await seedDefaultMastersForUser(user._id);
  }

  const matchedMember = (user.familyMembers || []).find((m) => m.mobile === normalized);

  res.json({
    token: sign(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      familyMembers: user.familyMembers,
      loggedInAs: matchedMember ? { name: matchedMember.name, mobile: matchedMember.mobile, role: 'Family Member' } : null,
    },
  });
});

export const me = asyncHandler(async (req, res) => res.json(await User.findById(req.userId)));

export const addFamilyMember = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const mobile = normalizeMobile(req.body.mobile);
  if (!name || !mobile) {
    return res.status(400).json({ message: 'Member name and mobile number are required' });
  }
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (user.familyMembers.some((m) => m.mobile === mobile)) {
    return res.status(400).json({ message: 'This mobile number is already added' });
  }
  user.familyMembers.push({ name, mobile });
  await user.save();
  res.status(201).json(user);
});

export const removeFamilyMember = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.familyMembers = user.familyMembers.filter((m) => String(m._id) !== req.params.memberId);
  await user.save();
  res.json(user);
});
