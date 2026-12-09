# PrepWise AI

PrepWise AI is a MERN-based interview preparation workspace with email-verified JWT authentication, AI-generated interview strategy, GitHub Project Defense Mode, and a Company Pipeline Planner.

For local installation, environment configuration (including SMTP for OTP email), AI provider setup, API routes and troubleshooting, read **[README_UPGRADE.md](README_UPGRADE.md)**. For production hosting while keeping local development working, follow **[DEPLOYMENT.md](DEPLOYMENT.md)**.

## Quick start

1. Configure `backend/.env` from `backend/.env.example`.
2. Start MongoDB.
3. In `backend/`, run `npm install` and `npm run dev`.
4. In `frontend/`, run `npm install`, create `.env` from `.env.example`, and run `npm run dev`.
5. Open the Vite URL shown in the terminal.

Email OTP requires SMTP credentials. Gemini API credits and email delivery are separate services.
