# PrepWise UI and Gemini update

## What changed

- Applied a consistent charcoal dark theme with a muted warm accent across authentication, dashboard, project defense, and company planner screens. Existing page structure and layout are retained.
- Added clearer loading indicators and action-specific button labels for report generation, repository connection, question generation, answer evaluation, scorecards, and planner actions.
- Updated the project-defense question prompt to generate one short, single-part question in plain language. The question is capped at 180 characters by validation.
- Set the default AI model to `gemini-3.1-flash-lite`. Interview reports, project-defense questions/evaluations, and company analysis all use the shared model service.

## Configure Gemini

### Direct Google Gemini API

Put these values in `backend/.env`:

```env
GOOGLE_GENAI_API_KEY=your_google_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
```

### Third-party AI-credit provider

Use this only if the provider exposes an OpenAI-compatible Chat Completions API:

```env
AI_API_BASE_URL=https://your-provider.example/v1
AI_API_KEY=your_provider_key
AI_MODEL=gemini-3.1-flash-lite
```

The backend appends `/chat/completions` to `AI_API_BASE_URL`. Some providers require a provider-specific model slug; if so, use the exact model identifier shown in that provider's dashboard. Provider support and available credits are controlled by the provider.

Do not put AI keys in frontend environment variables, source code, screenshots, or a ZIP shared with others. Keep the real `backend/.env` local and private. The ZIP includes only `backend/.env.example`.

## Run locally

```powershell
cd backend
npm install
npm run dev
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Restart the backend after editing `backend/.env`.
