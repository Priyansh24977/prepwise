# PrepWise AI — Local + Production Deployment

This project is configured for one-origin production hosting. The Node/Express service serves both the API and the built React app. This is intentional: login uses httpOnly cookies, and serving the frontend and API from one origin avoids cross-site cookie restrictions.

## Recommended hosting layout

- **Render Web Service:** hosts Express API and the built Vite frontend together.
- **MongoDB Atlas:** managed database; do not use a local MongoDB address in production.
- **AI provider:** keep the provider key and endpoint in Render backend environment variables only.
- **Email provider:** SMTP credentials stay in Render backend environment variables.

The repository includes `render.yaml` and `.node-version` for this layout. Connect the GitHub repository to Render and create the service from the Blueprint. If creating the service manually, use:

- Runtime: Node
- Build command: `PUPPETEER_SKIP_DOWNLOAD=true npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend`
- Start command: `npm start --prefix backend`
- Health check path: `/api/health`
- Node version: `22.16.0` (or newer Node 22 LTS)

The build skips Puppeteer's bundled Chrome download to keep deployment lighter. Resume PDF generation already has a PDFKit fallback if Chromium is unavailable on the host.

## Production environment variables

Set these in the Render service's Environment tab. Never commit real values or put secrets in `frontend/.env`.

| Variable | Required | Value / notes |
|---|---:|---|
| `NODE_ENV` | Yes | `production` |
| `JWT_SECRET` | Yes | Long random secret; Render Blueprint can generate it |
| `MONGO_URL` | Yes | MongoDB Atlas connection string; allow Render's outbound IPs or use Atlas network access appropriately |
| `SMTP_HOST` | Yes for OTP | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | Yes for OTP | `587` for Gmail STARTTLS |
| `SMTP_USER` | Yes for OTP | Sender mailbox |
| `SMTP_PASS` | Yes for OTP | App password / SMTP credential |
| `SMTP_FROM` | Recommended | Same verified sender address |
| `GOOGLE_GENAI_API_KEY` | If using Google directly | Direct Google GenAI API key |
| `GEMINI_MODEL` | If using Google directly | `gemini-3.1-flash-lite` if enabled on the account |
| `AI_API_BASE_URL` | If using third-party credits | Provider's OpenAI-compatible base URL ending in `/v1` (only if its API is Chat Completions compatible) |
| `AI_API_KEY` | If using third-party credits | Provider API key |
| `AI_MODEL` | If using third-party credits | Exact model ID shown by the provider, e.g. `gemini-3.1-flash-lite` if that is the provider's ID |
| `GITHUB_TOKEN` | Optional | Personal access token to raise GitHub API rate limits |

Use **either** direct Google configuration or the third-party OpenAI-compatible configuration. The application checks `AI_API_BASE_URL` first when it is set. If your AI credits provider uses a different API protocol, its endpoint cannot be assumed compatible just because it offers a Gemini model.

For MongoDB Atlas, create a database user, copy the application's connection string, replace the username/password placeholders, and make sure network access permits the deployed service. Do not use `localhost` or `127.0.0.1` for the production database.

## Local development (unchanged)

Terminal 1 — backend:

```powershell
cd backend
Copy-Item .env.example .env   # only the first time
npm install
npm run dev
```

Terminal 2 — frontend:

```powershell
cd frontend
Copy-Item .env.example .env   # only the first time
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`. Keep `VITE_API_URL` blank. Vite forwards `/api` requests to `http://localhost:8080`. MongoDB and SMTP/AI settings remain in `backend/.env`.

## How environment switching works

- **Local:** Vite dev server proxies `/api` to the local Express server.
- **Production:** Express serves `frontend/dist` and `/api/*` from the same Render domain. No `VITE_API_URL` is required.
- **Separate frontend/backend hosting (not the default):** set `VITE_API_URL` at frontend build time to the backend origin, and set `FRONTEND_URL` (or comma-separated `FRONTEND_URLS`) on the backend to the exact frontend origin(s). Credentials are enabled for CORS. Cross-site cookie behavior depends on both hosts and browser privacy settings, so the single-origin deployment above is preferred.

## Verify after deployment

1. Open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`. It should return `{"status":"ok","service":"prepwise-api"}`.
2. Open the root URL; the PrepWise frontend should load.
3. Register/login and refresh the page; the session should remain authenticated.
4. Test OTP delivery (SMTP), then test one AI report, one Defense Mode session, and one Company Planner analysis.
5. Check Render logs if a feature fails. Never paste secrets into logs, screenshots, or chat.

## Important

- Render free services may sleep when idle and the first request can take longer.
- Local MongoDB data does not automatically move to Atlas; migrate/import it if you need existing accounts and reports.
- API keys, JWT secrets, SMTP passwords, and GitHub tokens belong only in backend environment variables.
- A successful health check confirms the server is running, not that MongoDB, SMTP, or AI credentials are all valid. Test each integration separately.
