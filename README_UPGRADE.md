# PrepWise AI — Full Workspace Upgrade

This package keeps the existing interview-report workflow and adds Project Defense Mode and the Company Pipeline Planner. The main dashboard, login, registration, report view and tools use one visual direction: warm ivory, charcoal, muted sage and terracotta, with restrained transitions.

## 1. Backend setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Fill `backend/.env` before starting:

- `MONGO_URL`: your MongoDB connection string.
- `JWT_SECRET`: a long random secret.
- `GOOGLE_GENAI_API_KEY` and `GEMINI_MODEL`: for the Google GenAI SDK-compatible provider. The default model is `gemini-3.1-flash-lite`.
- OR `AI_API_BASE_URL`, `AI_API_KEY`, and `AI_MODEL`: only when your third-party provider exposes an OpenAI-compatible Chat Completions endpoint. Set `AI_MODEL=gemini-3.1-flash-lite` for Gemini 3.1 Flash-Lite if that model is enabled on your provider account. `AI_API_BASE_URL` should end at `/v1`; the backend appends `/chat/completions`.
- `GITHUB_TOKEN`: optional; server-side only, to raise GitHub API limits.

### Email OTP setup (separate from Gemini credits)

OTP delivery uses SMTP through Nodemailer. Your Gemini credit provider does not provide email delivery.

For Gmail SMTP:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=youraddress@gmail.com
SMTP_PASS=your_16_character_Google_App_Password
SMTP_FROM=youraddress@gmail.com
```

Use a Google App Password (requires 2-Step Verification); do not use your normal Gmail password. If you use another email provider, enter its SMTP host, port, username and SMTP password instead. Never commit `.env` or expose SMTP/Gemini credentials in frontend variables.

The API now returns an explicit 503/502 error if email is not configured or delivery fails. It no longer reports a console-only OTP as successfully emailed and does not print OTPs to the terminal. OTPs expire after five minutes. Email sending is rate-limited.

Start the backend:

```powershell
npm run dev
```

Health check: `GET http://localhost:8080/api/health`.

## 2. Frontend setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

`frontend/.env` is optional for the recommended setup. Leave `VITE_API_URL` blank: Vite proxies `/api` to `http://localhost:8080` locally, and the production Express server serves the built frontend and API from the same origin. Only set `VITE_API_URL` when deliberately hosting the frontend and backend on separate origins. The same API configuration is used by authentication, interview reports, Defense Mode and Company Planner.

## 3. Main features

- Existing email/password login and OTP registration.
- Interview strategy generation from a job description plus PDF resume or self-description.
- Project Defense Mode: public GitHub repository ingestion, one question at a time, answer scoring and weak-topic scorecard.
- Company Pipeline Planner: JD text or PDF brochure analysis, editable company blueprint and a day-by-day checklist schedule.
- Schedule generation and checkbox updates are deterministic backend operations and do not call Gemini.

## 4. API endpoints

### Authentication
- `POST /api/auth/send-otp` — `{ "username": "...", "email": "..." }`
- `POST /api/auth/register-with-otp` — `{ "username": "...", "email": "...", "password": "...", "otp": "123456" }`
- `POST /api/auth/login` — `{ "email": "...", "password": "..." }`
- `GET /api/auth/getme` — authenticated
- `GET /api/auth/logout`

### Defense Mode (all authenticated)
- `POST /api/defense/sessions` — `{ "repoUrl": "https://github.com/owner/repo" }`
- `POST /api/defense/sessions/:id/question`
- `POST /api/defense/sessions/:id/answer` — `{ "questionId": "...", "answer": "..." }`
- `GET /api/defense/sessions/:id`

Only public GitHub repositories are accepted. The ingestion service selects up to 15 files and approximately 60 KB. Repository text and candidate answers are treated as untrusted data in model prompts. Questions are validated with Zod and one retry is made only for invalid structured output.

### Company Planner (all authenticated)
- `POST /api/company-plans/analyze` — JSON `{ "jobDescription": "..." }` or multipart field `brochure` (PDF)
- `GET /api/company-plans`
- `GET /api/company-plans/:id`
- `PUT /api/company-plans/:id` — save edited blueprint
- `POST /api/company-plans/:id/schedule` — `{ "startDate": "2026-12-10", "endDate": "2026-12-20", "hoursPerDay": 2, "weakAreas": ["DSA", "SQL"] }`
- `PATCH /api/company-plans/:id/schedule/:dayId/tasks/:taskId` — `{ "done": true }`

## 5. Gemini credit usage

- One model request per Defense question.
- One model request per answer evaluation.
- One model request per company JD/PDF analysis.
- At most one additional request when the model output fails Zod/JSON validation.
- No model request for schedule generation, editing the blueprint, or checking off tasks.

## 6. Important local checks

- Ensure MongoDB is running and `MONGO_URL` is correct.
- Ensure `JWT_SECRET` is set.
- Ensure SMTP settings are valid before testing OTP registration.
- Ensure the configured Gemini provider endpoint format and model ID match your provider's documentation.
- Never commit backend `.env`.


## 7. Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the recommended single-service Render deployment, MongoDB Atlas setup, production environment variables, and local-versus-production behavior.
