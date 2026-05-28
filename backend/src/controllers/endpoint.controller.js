import { z } from 'zod';
import { EndpointModel } from '../models/endpoint.model.js';
import { AppError, asyncHandler } from '../utils/appError.js';

export const endpointSchema = z.object({
  endpoint_name: z.string().min(1).max(255),
  get_url: z.string().url(),
  put_url: z.string().url().optional().nullable(),
  api_key: z.string().optional().nullable(),
  auth_header: z.string().optional().nullable(),
  model_provider: z.enum(['gemini', 'nvidia']),
  model_name: z.string().min(1).max(100),
  prompt_template: z.string().optional().nullable(),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const endpointUpdateSchema = endpointSchema.partial();

export const list = asyncHandler(async (req, res) => {
  const items = await EndpointModel.list();
  res.json({ success: true, data: items });
});

export const get = asyncHandler(async (req, res) => {
  const item = await EndpointModel.findById(req.params.id);
  if (!item) throw new AppError('Endpoint not found', 404);
  res.json({ success: true, data: item });
});

export const create = asyncHandler(async (req, res) => {
  const item = await EndpointModel.create(req.body);
  res.status(201).json({ success: true, data: item });
});

export const update = asyncHandler(async (req, res) => {
  const item = await EndpointModel.update(req.params.id, req.body);
  if (!item) throw new AppError('Endpoint not found', 404);
  res.json({ success: true, data: item });
});

export const remove = asyncHandler(async (req, res) => {
  const ok = await EndpointModel.remove(req.params.id);
  if (!ok) throw new AppError('Endpoint not found', 404);
  res.json({ success: true });
});
