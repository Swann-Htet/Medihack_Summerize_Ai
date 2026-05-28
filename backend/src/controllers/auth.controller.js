import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UserModel } from '../models/user.model.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import config from '../config/index.js';

export const registerSchema = z.object({
  username: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'user']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function sign(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

export const register = asyncHandler(async (req, res) => {
  const { username, email, password, role } = req.body;
  const existing = await UserModel.findByEmail(email);
  if (existing) throw new AppError('Email already registered', 409);
  const hash = await bcrypt.hash(password, 10);
  const user = await UserModel.create({ username, email, password: hash, role });
  res.status(201).json({ success: true, user, token: sign(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await UserModel.findByEmail(email);
  if (!user) throw new AppError('Invalid credentials', 401);
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new AppError('Invalid credentials', 401);
  const safe = { id: user.id, username: user.username, email: user.email, role: user.role };
  res.json({ success: true, user: safe, token: sign(safe) });
});

export const me = asyncHandler(async (req, res) => {
  const user = await UserModel.findById(req.user.id);
  res.json({ success: true, user });
});
