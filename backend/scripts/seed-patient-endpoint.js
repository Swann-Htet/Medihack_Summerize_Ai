/**
 * Insert / upsert the "Patient API" endpoint pointing at the local mock routes.
 *
 *   node scripts/seed-patient-endpoint.js
 *
 * Override the host the row uses (the URL the BACKEND will call) with:
 *   MOCK_HOST=http://localhost:5000 node scripts/seed-patient-endpoint.js
 *   MOCK_HOST=http://157.245.201.229:5000 node scripts/seed-patient-endpoint.js
 */
import 'dotenv/config';
import pool from '../src/config/db.js';

const HOST = process.env.MOCK_HOST || `http://localhost:${process.env.PORT || 5000}`;

const promptTemplate = `You are a clinical summarization assistant.

Summarize the patient record below in a professional medical tone.
Highlight: diagnosis, current medications, allergies, vital-sign concerns, and treatment progress.

Output STRICT JSON only, matching this schema:
{
  "patient_id": string,
  "summary": string
}

Patient record:
{{data}}`;

const row = {
  endpoint_name: 'Patient API (mock large dataset)',
  get_url: `${HOST}/mock/examples/patient_large_data.json`,
  put_url: `${HOST}/mock/examples/result.json`,
  api_key: null,
  auth_header: null,
  model_provider: 'nvidia',
  model_name: 'meta/llama-3.1-70b-instruct',
  prompt_template: promptTemplate,
  status: 'active',
};

async function main() {
  try {
    const [existing] = await pool.query(
      'SELECT id FROM api_endpoints WHERE endpoint_name = ? LIMIT 1',
      [row.endpoint_name]
    );
    if (existing.length) {
      const id = existing[0].id;
      await pool.query(
        `UPDATE api_endpoints
            SET get_url=?, put_url=?, api_key=?, auth_header=?,
                model_provider=?, model_name=?, prompt_template=?, status=?
          WHERE id=?`,
        [
          row.get_url, row.put_url, row.api_key, row.auth_header,
          row.model_provider, row.model_name, row.prompt_template, row.status, id,
        ]
      );
      console.log(`Updated endpoint #${id}: ${row.endpoint_name}`);
    } else {
      const [result] = await pool.query(
        `INSERT INTO api_endpoints
           (endpoint_name, get_url, put_url, api_key, auth_header,
            model_provider, model_name, prompt_template, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          row.endpoint_name, row.get_url, row.put_url, row.api_key, row.auth_header,
          row.model_provider, row.model_name, row.prompt_template, row.status,
        ]
      );
      console.log(`Inserted endpoint #${result.insertId}: ${row.endpoint_name}`);
    }
    console.log(`  GET: ${row.get_url}`);
    console.log(`  PUT: ${row.put_url}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
