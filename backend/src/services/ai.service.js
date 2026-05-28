import axios from 'axios';
import config from '../config/index.js';
import { AppError } from '../utils/appError.js';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const NVIDIA_BASE = 'https://integrate.api.nvidia.com/v1/chat/completions';

async function callGemini({ model, prompt, apiKey }) {
  const key = apiKey || config.ai.geminiApiKey;
  if (!key) throw new AppError('Gemini API key not configured', 400);
  const url = `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent?key=${key}`;
  try {
    const { data } = await axios.post(
      url,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
      },
      { timeout: 60000 }
    );
    const text =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    return text.trim();
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message;
    throw new AppError(`Gemini request failed: ${msg}`, 502);
  }
}

async function callNvidia({ model, prompt, apiKey }) {
  const key = apiKey || config.ai.nvidiaApiKey;
  if (!key) throw new AppError('NVIDIA API key not configured', 400);
  try {
    const { data } = await axios.post(
      NVIDIA_BASE,
      {
        model,
        messages: [
          { role: 'system', content: 'You are a precise JSON-only summarization assistant. Respond with valid JSON only.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
      },
      {
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        timeout: 60000,
      }
    );
    return (data?.choices?.[0]?.message?.content || '').trim();
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message;
    throw new AppError(`NVIDIA request failed: ${msg}`, 502);
  }
}

/**
 * Generic dispatcher.
 * @param {{provider: 'gemini'|'nvidia', model: string, prompt: string, apiKey?: string}} opts
 * @returns {Promise<string>} raw text response (expected JSON string)
 */
export async function generateSummary({ provider, model, prompt, apiKey }) {
  switch ((provider || '').toLowerCase()) {
    case 'gemini':
      return callGemini({ model, prompt, apiKey });
    case 'nvidia':
      return callNvidia({ model, prompt, apiKey });
    default:
      throw new AppError(`Unsupported AI provider: ${provider}`, 400);
  }
}

/**
 * Parse and validate an AI response into JSON.
 * Strips markdown fences if present.
 */
export function parseAiJson(raw) {
  if (!raw) throw new AppError('Empty AI response', 502);
  let text = raw.trim();
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new AppError(`AI response is not valid JSON: ${err.message}`, 502, { raw });
  }
}
