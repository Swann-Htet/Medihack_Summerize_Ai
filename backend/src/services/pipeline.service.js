import axios from 'axios';
import { AppError } from '../utils/appError.js';
import { EndpointModel } from '../models/endpoint.model.js';
import { SummaryLogModel } from '../models/summaryLog.model.js';
import { buildPrompt } from './prompt.service.js';
import { generateSummary, parseAiJson } from './ai.service.js';
import logger from '../utils/logger.js';

function buildHeaders(endpoint) {
  const headers = { Accept: 'application/json' };
  if (endpoint.auth_header && endpoint.api_key) {
    headers[endpoint.auth_header] = endpoint.api_key;
  } else if (endpoint.api_key) {
    headers.Authorization = `Bearer ${endpoint.api_key}`;
  }
  return headers;
}

async function fetchRecords(endpoint) {
  try {
    const { data } = await axios.get(endpoint.get_url, {
      headers: buildHeaders(endpoint),
      timeout: 30000,
    });
    // Accept { records: [...] } or a bare array or a single object.
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.records)) return data.records;
    if (data && typeof data === 'object') return [data];
    throw new AppError('Unexpected JSON shape from GET endpoint', 422);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`GET ${endpoint.get_url} failed: ${err.message}`, 502);
  }
}

async function sendSummary(endpoint, summary) {
  if (!endpoint.put_url) return { skipped: true };
  try {
    const { status } = await axios.put(endpoint.put_url, summary, {
      headers: { ...buildHeaders(endpoint), 'Content-Type': 'application/json' },
      timeout: 30000,
    });
    return { status };
  } catch (err) {
    throw new AppError(
      `PUT ${endpoint.put_url} failed: ${err.response?.status || ''} ${err.message}`,
      502
    );
  }
}

/**
 * Run the full pipeline for one endpoint.
 * Returns { processed, results: [{ record, summary, putStatus, logId, error? }] }
 */
export async function runEndpointPipeline(endpointId, { dryRun = false } = {}) {
  const endpoint = await EndpointModel.findById(endpointId);
  if (!endpoint) throw new AppError('Endpoint not found', 404);
  if (endpoint.status !== 'active') {
    throw new AppError('Endpoint is inactive', 400);
  }

  const records = await fetchRecords(endpoint);
  const results = [];

  for (const record of records) {
    results.push(await summarizeOne(endpoint, record, { dryRun }));
  }

  return { processed: results.length, results };
}

/**
 * Fetch records via the endpoint's GET URL without running AI.
 */
export async function fetchEndpointRecords(endpointId) {
  const endpoint = await EndpointModel.findById(endpointId);
  if (!endpoint) throw new AppError('Endpoint not found', 404);
  const records = await fetchRecords(endpoint);
  return { endpoint, records };
}

/**
 * Summarize a single record (provided by caller) using the endpoint's AI config.
 */
export async function summarizeRecord(endpointId, record, { dryRun = false } = {}) {
  const endpoint = await EndpointModel.findById(endpointId);
  if (!endpoint) throw new AppError('Endpoint not found', 404);
  if (endpoint.status !== 'active') {
    throw new AppError('Endpoint is inactive', 400);
  }
  return summarizeOne(endpoint, record, { dryRun });
}

async function summarizeOne(endpoint, record, { dryRun }) {
  const entry = { record };
  const startedAt = Date.now();
  try {
    const prompt = buildPrompt(endpoint.prompt_template, record);
    const raw = await generateSummary({
      provider: endpoint.model_provider,
      model: endpoint.model_name,
      prompt,
    });
    const summary = parseAiJson(raw);
    entry.summary = summary;

    let putStatus = 'dry-run';
    if (!dryRun) {
      const put = await sendSummary(endpoint, summary);
      putStatus = put.skipped ? 'skipped' : String(put.status);
    }
    entry.putStatus = putStatus;

    const log = await SummaryLogModel.create({
      endpoint_id: endpoint.id,
      original_data: record,
      ai_summary: summary,
      response_status: `success:${putStatus}`,
    });
    entry.logId = log.id;
  } catch (err) {
    logger.error(`Pipeline error for endpoint ${endpoint.id}: ${err.message}`);
    entry.error = err.message;
    await SummaryLogModel.create({
      endpoint_id: endpoint.id,
      original_data: record,
      ai_summary: { error: err.message },
      response_status: 'error',
    });
  }
  entry.elapsedMs = Date.now() - startedAt;
  return entry;
}
