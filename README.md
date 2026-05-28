# MediHack — AI Data Summarization Platform

Configurable pipeline that:

1. **Pulls** JSON records from any external API (GET).
2. **Summarizes** each record with a selectable AI model (**Google Gemini** or **NVIDIA NIM**).
3. **Dispatches** the structured summary back to a destination API (PUT).
4. **Logs** every input/output pair to MySQL for audit and review.

Built for the MediHack medical-record summarization use case (patient JSON → structured clinical summary), but the engine is data-agnostic.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind · Zustand · Express 4 · MySQL/MariaDB · JWT · Zod · Winston.
**UI:** minimal red + white dashboard, Space Grotesk font.

---

## Project structure

```
MediHack/
├── frontend/                 Next.js 16 (App Router) + Tailwind + Zustand
├── backend/                  Express + mysql2 + JWT + Winston
│   ├── src/
│   │   ├── routes/           auth, endpoints, ai-models, summary, mock
│   │   ├── services/         ai.service, pipeline.service, prompt.service
│   │   └── ...
│   └── scripts/              hash-password.js, seed-patient-endpoint.js
├── database/
│   └── schema.sql            Importable via mysql CLI or phpMyAdmin
├── examples/
│   ├── patient_large_data.json    Mock dataset (5 patient records)
│   └── result.json                Generated AI summaries (gitignored)
├── prompts/                  Reusable prompt templates
├── LICENSE                   MIT
├── README.md
└── .gitignore
```

---

## 1. Database (MySQL / MariaDB)

### Option A — CLI

```bash
mysql -h 127.0.0.1 -P 3306 -u root < database/schema.sql
```

### Option B — phpMyAdmin / XAMPP

1. Start XAMPP → Apache + MySQL.
2. Open <http://localhost/phpmyadmin>.
3. **Import** → select `database/schema.sql` → **Go**.

Creates database **`ai_summary_system`** with tables: `users`, `api_endpoints`, `summary_logs`, `ai_models`, and a default admin user row.

### Set the admin password

```bash
cd backend
npm install
node scripts/hash-password.js "your-new-password"
# Paste the printed hash into users.password (id = 1)
```

The seeded default hash in `schema.sql` is intentionally not usable — generate your own.

---

## 2. Backend

```bash
cd backend
cp .env.example .env       # fill in DB credentials + AI API keys
npm install
npm run dev                # http://localhost:5050
```

### Environment variables (`backend/.env`)

```
PORT=5050
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ai_summary_system
DB_USER=root
DB_PASSWORD=

JWT_SECRET=change_me_to_a_long_random_string_at_least_32_chars
JWT_EXPIRES_IN=7d

GEMINI_API_KEY=your_gemini_api_key_here
NVIDIA_API_KEY=your_nvidia_api_key_here

CORS_ORIGIN=http://localhost:3999
```

### API routes

| Method | Route                            | Description                                |
|--------|----------------------------------|--------------------------------------------|
| POST   | `/api/auth/register`             | Create user                                |
| POST   | `/api/auth/login`                | JWT login                                  |
| GET    | `/api/auth/me`                   | Current user                               |
| GET    | `/api/endpoints`                 | List endpoints                             |
| POST   | `/api/endpoints`                 | Create endpoint                            |
| GET    | `/api/endpoints/:id`             | Get one                                    |
| PUT    | `/api/endpoints/:id`             | Update                                     |
| DELETE | `/api/endpoints/:id`             | Delete                                     |
| GET    | `/api/ai-models`                 | List registered models                     |
| POST   | `/api/ai-models`                 | Register model                             |
| PUT    | `/api/ai-models/:id`             | Update                                     |
| DELETE | `/api/ai-models/:id`             | Remove                                     |
| POST   | `/api/summary/run/:id`           | Run full pipeline (batch)                  |
| GET    | `/api/summary/records/:id`       | Fetch records via endpoint config (no AI)  |
| POST   | `/api/summary/summarize/:id`     | Summarize a single record (live runner)    |
| GET    | `/api/summary/logs`              | List summary logs                          |
| GET    | `/api/summary/logs/:id`          | Log detail                                 |
| GET    | `/api/health`                    | Health probe (public)                      |

All `/api/*` routes except `/auth/login`, `/auth/register`, and `/health` require `Authorization: Bearer <token>`.

### Built-in mock data endpoints (public)

For local demos without a real upstream:

| Method | Route                                          | Description                            |
|--------|------------------------------------------------|----------------------------------------|
| GET    | `/mock/examples/patient_large_data.json`       | Returns the 5-patient mock dataset     |
| PUT    | `/mock/examples/result.json`                   | Appends a summary into `examples/result.json` |
| GET    | `/mock/examples/result.json`                   | Read back all stored summaries         |

Aliases: `/mock/patients`, `/mock/patient-summary`.

### Seed the demo endpoint

```bash
cd backend
MOCK_HOST=http://localhost:5050 node scripts/seed-patient-endpoint.js
```

Upserts a "Patient API" row (provider `nvidia`, model `meta/llama-3.1-70b-instruct`) wired to the mock URLs above.

### Pipeline behavior (`POST /api/summary/run/:id`)

1. Loads endpoint config from MySQL.
2. `GET get_url` (auth header applied if set) → accepts `{ records: [...] }`, a bare array, or a single object.
3. For each record:
   - Builds the prompt from `prompt_template` (tokens: `{{data}}`, `{{rules}}`, `{{format}}`, `{{instructions}}`, `{{system_prompt}}`).
   - Calls Gemini or NVIDIA via `backend/src/services/ai.service.js`.
   - Parses the AI response as strict JSON (markdown fences stripped).
   - `PUT put_url` with the summary unless `dryRun: true`.
   - Writes a row to `summary_logs`.

The single-record route (`/summary/summarize/:id`) runs the same logic on a record supplied in the body and is what powers the **Live AI Runner** UI.

---

## 3. Frontend

```bash
cd frontend
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5050/api
npm install
npm run dev                  # http://localhost:3999
```

> The dev script binds `0.0.0.0` so you can reach it from another machine on your LAN. If you load it via a remote IP, add that IP to `allowedDevOrigins` in `frontend/next.config.js`.

### Pages

| Path                              | Purpose                                            |
|-----------------------------------|----------------------------------------------------|
| `/login`                          | JWT login                                          |
| `/dashboard`                      | Overview + stats                                   |
| `/dashboard/endpoints`            | API endpoint table                                 |
| `/dashboard/endpoints/new`        | Create endpoint                                    |
| `/dashboard/endpoints/[id]`       | Edit endpoint (prefilled)                          |
| `/dashboard/models`               | AI model registry                                  |
| `/dashboard/prompts`              | Per-endpoint prompt template editor                |
| `/dashboard/run`                  | Batch pipeline runner (with dry-run, opens live)   |
| `/dashboard/run-live`             | **Live AI Runner** — per-record progress + symptom chips + model box |
| `/dashboard/logs`                 | Summary log viewer with JSON export                |

---

## 4. End-to-end demo

1. `npm run dev` for both `backend/` and `frontend/`.
2. Visit <http://localhost:3999/login>, sign in with the admin password you generated.
3. Run `node backend/scripts/seed-patient-endpoint.js` once.
4. Open **Live AI Runner** → select **"Patient API (mock large dataset)"** → click **Run all**.
5. Watch each of the 5 patients flow through *Pending → Sending → AI thinking → Writing result → Done*. Symptom chips (medications, allergies, vitals) appear on each card; the right pane shows input JSON vs AI output side-by-side.
6. Inspect `examples/result.json` or **Summary Logs** to review the written summaries.

Expected AI output shape:

```json
{
  "patient_id": "P1001",
  "summary": "42-year-old male diagnosed with Type 2 Diabetes. Currently on Metformin and Insulin..."
}
```

---

## 5. Security notes

- **Never commit** real API keys. `.env` is gitignored; `.env.example` ships placeholders only. If a key has been exposed, rotate it in the provider's console.
- API keys persist in MySQL (`TEXT`) for external data APIs — encrypt at rest in production (AES via Node `crypto`, or a KMS).
- The default `JWT_SECRET` is dev-only. Replace with a long random string before any real deployment.
- `/api` is rate-limited (200 req/min/IP). Helmet, strict JSON parsing, and Zod validation are applied on every request.
- The seeded admin password in `schema.sql` is an invalid placeholder hash — regenerate via `scripts/hash-password.js` before first login.

---

## License

MIT — see [LICENSE](LICENSE).
