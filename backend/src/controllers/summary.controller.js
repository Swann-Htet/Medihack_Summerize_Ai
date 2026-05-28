import { z } from 'zod';
import {
  runEndpointPipeline,
  fetchEndpointRecords,
  summarizeRecord,
} from '../services/pipeline.service.js';
import { SummaryLogModel } from '../models/summaryLog.model.js';
import { asyncHandler } from '../utils/appError.js';

export const runSchema = z.object({
  dryRun: z.boolean().optional(),
});

export const summarizeSchema = z.object({
  record: z.any(),
  dryRun: z.boolean().optional(),
});

export const run = asyncHandler(async (req, res) => {
  const result = await runEndpointPipeline(req.params.id, {
    dryRun: !!req.body?.dryRun,
  });
  res.json({ success: true, ...result });
});

export const records = asyncHandler(async (req, res) => {
  const data = await fetchEndpointRecords(req.params.id);
  res.json({
    success: true,
    endpoint: {
      id: data.endpoint.id,
      endpoint_name: data.endpoint.endpoint_name,
      model_provider: data.endpoint.model_provider,
      model_name: data.endpoint.model_name,
      get_url: data.endpoint.get_url,
      put_url: data.endpoint.put_url,
    },
    records: data.records,
  });
});

export const summarizeOne = asyncHandler(async (req, res) => {
  const entry = await summarizeRecord(req.params.id, req.body.record, {
    dryRun: !!req.body.dryRun,
  });
  res.json({ success: true, ...entry });
});

export const logs = asyncHandler(async (req, res) => {
  const { endpointId, limit } = req.query;
  const data = await SummaryLogModel.list({
    endpointId: endpointId ? Number(endpointId) : null,
    limit: limit ? Number(limit) : 100,
  });
  res.json({ success: true, data });
});

export const logById = asyncHandler(async (req, res) => {
  const data = await SummaryLogModel.findById(req.params.id);
  res.json({ success: true, data });
});
