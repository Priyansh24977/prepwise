PrepWise AI
PrepWise AI is an AI-powered interview preparation platform built with the MERN stack. It helps candidates prepare for interviews, practise explaining their GitHub projects, and organise company-specific preparation plans in one workspace.
Features
Authentication: email/password login, OTP-based registration, and cookie-based sessions.
AI Interview Preparation: generate an interview preparation report using a job description and a PDF resume or a self-description.
Project Defense Mode: connect a public GitHub repository, receive project-related questions one at a time, submit answers, and review feedback and weak areas.
Company Pipeline Planner: analyse a job description or PDF brochure, edit the resulting preparation blueprint, and create a day-by-day checklist.
Dark interface: consistent dark styling with clearer loading and action states.
Technology
Frontend: React 19, Vite, React Router, Axios, Sass
Backend: Node.js, Express 5
Database: MongoDB with Mongoose
AI: Google Gemini (`gemini-3.1-flash-lite`) or a compatible third-party AI provider
Authentication: JWT stored in HTTP-only cookies, bcrypt password hashing
Email: SMTP/Nodemailer for OTP delivery
Other: GitHub API, PDF parsing and generation
Project structure
```text
PrepWise-AI/
├── backend/          # Express API, authentication, AI services and database models
├── frontend/         # React + Vite application
├── render.yaml       # Render Blueprint configuration
├── .node-version     # Recommended Node.js version
└── README.md
```
Requirements
Node.js 22 LTS (the deployment configuration targets Node 22)
npm
MongoDB running locally, or a MongoDB Atlas database
An AI provider API key
SMTP credentials if you want email OTP registration to work
Run locally
Open two PowerShell terminals from the project root.
1. Configure the backend
```powershell
cd backend
Copy-Item .env.example .env
npm install
```
Edit `backend/.env` and set the required values. At minimum, configure:
```env
NODE_ENV=development
PORT=8080
MONGO_URL=mongodb://127.0.0.1:27017/prepwise
JWT_SECRET=replace_with_a_long_random_secret
```
For direct Google Gemini access, configure:
```env
GOOGLE_GENAI_API_KEY=your_google_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
```
Alternatively, if your AI-credit provider offers an OpenAI-compatible Chat Completions API, configure its exact endpoint and model identifier:
```env
AI_API_BASE_URL=https://your-provider.example/v1
AI_API_KEY=your_provider_api_key
AI_MODEL=gemini-3.1-flash-lite
```
The application appends `/chat/completions` to `AI_API_BASE_URL`. Use the exact model slug and endpoint format supplied by your provider. Do not configure both AI options unless you understand the backend provider-selection behavior; the third-party configuration takes precedence when `AI_API_BASE_URL` is set.
2. Configure email OTP
OTP email delivery is separate from Gemini and requires an SMTP provider. For Gmail, use a Google App Password (not your normal account password):
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=youraddress@gmail.com
SMTP_PASS=your_16_character_app_password
SMTP_FROM=youraddress@gmail.com
```
If SMTP is not configured correctly, OTP registration/email delivery will fail. Restart the backend after changing environment variables.
3. Start the backend
From the `backend` directory:
```powershell
npm run dev
```
The API runs on `http://localhost:8080` by default. Health check:
```text
http://localhost:8080/api/health
```
4. Start the frontend
In the second terminal, from the project root:
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Open the local URL printed by Vite (usually `http://localhost:5173`). Keep `VITE_API_URL` blank for the standard local setup; Vite proxies `/api` requests to the backend.
Production deployment (Render + MongoDB Atlas)
The recommended deployment uses one Render Web Service for both the Express API and the built React frontend. This keeps the frontend and API on the same origin, which is preferable for HTTP-only authentication cookies.
Push this project to a GitHub repository.
Create a MongoDB Atlas cluster and database user. Copy its connection string and replace the username, password and database name placeholders.
In MongoDB Atlas Network Access, allow connections from the deployed service using the network access configuration appropriate for your Atlas/Render setup.
In Render, choose New → Blueprint, connect the GitHub repository, and select the repository's `render.yaml` file.
Add the required secret values in the Render service's Environment settings.
Deploy and wait for the build to finish.
The included `render.yaml` configures the build and start commands. If configuring a Render Web Service manually, use:
Runtime: Node
Build command:
```bash
  PUPPETEER_SKIP_DOWNLOAD=true npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend
  ```
Start command:
```bash
  npm start --prefix backend
  ```
Health check path: `/api/health`
Render environment variables
Set these in Render's Environment tab. Do not put real secrets in `render.yaml`, GitHub, or frontend variables.
Variable	Required	Description
`NODE_ENV`	Yes	Set to `production`.
`JWT_SECRET`	Yes	Long, random secret.
`MONGO_URL`	Yes	MongoDB Atlas connection string.
`SMTP_HOST`	For email OTP	SMTP server hostname.
`SMTP_PORT`	For email OTP	Usually `587` for Gmail STARTTLS.
`SMTP_USER`	For email OTP	SMTP account username/sender.
`SMTP_PASS`	For email OTP	SMTP password or app password.
`SMTP_FROM`	Recommended	Verified sender address.
`GOOGLE_GENAI_API_KEY`	If using Google directly	Google GenAI API key.
`GEMINI_MODEL`	If using Google directly	Model enabled for your account, e.g. `gemini-3.1-flash-lite`.
`AI_API_BASE_URL`	If using a compatible third-party provider	Provider's OpenAI-compatible base URL ending in `/v1`.
`AI_API_KEY`	If using a compatible third-party provider	Provider API key.
`AI_MODEL`	If using a compatible third-party provider	Exact model ID from the provider.
`GITHUB_TOKEN`	Optional	Server-side token to increase GitHub API rate limits.
Use either the direct Google Gemini variables or the third-party compatible-provider variables. A provider offering a Gemini model does not automatically mean it supports the OpenAI Chat Completions API.
After deployment, check `https://YOUR-SERVICE.onrender.com/api/health`. A successful health check confirms that the server responds; separately test database connectivity, login, OTP delivery, AI report generation, Project Defense Mode and the Company Planner.
Useful API routes
Method	Route	Purpose
`POST`	`/api/auth/send-otp`	Send registration OTP.
`POST`	`/api/auth/register-with-otp`	Register with OTP verification.
`POST`	`/api/auth/login`	Log in.
`GET`	`/api/auth/getme`	Get the current authenticated user.
`GET`	`/api/auth/logout`	Log out.
`POST`	`/api/defense/sessions`	Start a GitHub project defense session.
`POST`	`/api/defense/sessions/:id/question`	Generate the next project question.
`POST`	`/api/defense/sessions/:id/answer`	Submit an answer for evaluation.
`GET`	`/api/defense/sessions/:id`	Retrieve a defense session.
`POST`	`/api/company-plans/analyze`	Analyse a job description or PDF brochure.
`GET`	`/api/company-plans`	List company plans.
`GET`	`/api/company-plans/:id`	Get a company plan.
`PUT`	`/api/company-plans/:id`	Update a company blueprint.
`POST`	`/api/company-plans/:id/schedule`	Generate a preparation schedule.
`PATCH`	`/api/company-plans/:id/schedule/:dayId/tasks/:taskId`	Update a schedule task.
Authenticated routes require the user's session cookie.
Security notes
Never commit `.env`, API keys, database credentials, SMTP passwords, JWT secrets or private tokens.
Keep real credentials only in `backend/.env` locally and in the hosting provider's secret environment settings in production.
`frontend/.env` must not contain private credentials. Only `VITE_` variables are exposed to browser code.
Do not publish private GitHub tokens or MongoDB connection strings in screenshots, logs or issue reports.
The GitHub Project Defense feature is intended for public repositories.
Troubleshooting
MongoDB connection error: confirm MongoDB is running locally or that the Atlas URI, database user and network access are correct.
OTP not received: verify SMTP host, port, sender, username and app password; check spam/junk and the backend logs. AI credits do not send email.
AI request fails: verify the provider key, endpoint protocol, model ID and remaining credits. Check backend logs without exposing credentials.
Frontend cannot reach API locally: ensure the backend is running on port `8080` and `VITE_API_URL` is blank for the standard Vite proxy setup.
Production page loads but an API feature fails: check `/api/health`, Render logs, MongoDB access and the relevant SMTP/AI configuration. A healthy API does not prove external integrations are configured.
Render first request is slow: free services may sleep while idle and need time to wake up.
License
Add a license file and update this section if you intend to distribute the project under a specific open-source license.