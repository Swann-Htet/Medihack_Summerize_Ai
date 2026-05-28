import { z } from 'zod';
import { AiModelRegistry } from '../models/aiModel.model.js';
import { AppError, asyncHandler } from '../utils/appError.js';

export const aiModelSchema = z.object({
  provider_name: z.enum(['gemini', 'nvidia']),
  model_name: z.string().min(1).max(100),
  api_key: z.string().optional().nullable(),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const list = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await AiModelRegistry.list() });
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await AiModelRegistry.create(req.body) });
});

export const update = asyncHandler(async (req, res) => {
  const item = await AiModelRegistry.update(req.params.id, req.body);
  if (!item) throw new AppError('Model not found', 404);
  res.json({ success: true, data: item });
});

export const remove = asyncHandler(async (req, res) => {
  const ok = await AiModelRegistry.remove(req.params.id);
  if (!ok) throw new AppError('Model not found', 404);
  res.json({ success: true });
});
