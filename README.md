# PrepWise AI

An AI-powered interview preparation platform that helps candidates prepare for job interviews through personalized interview strategies, resume assistance, and AI-generated insights.

## Overview

PrepWise AI is designed to make interview preparation more structured and accessible. Users can provide their professional background and target job description to receive an AI-generated interview preparation report.

The platform combines a modern web interface with AI-powered backend services to generate relevant interview questions, identify skill gaps, and provide actionable preparation roadmaps.

## Features

- **AI Interview Strategy:** Generate personalized interview preparation reports based on your profile and job description.
- **Technical Interview Questions:** Get role-specific technical questions and suggested answers.
- **Behavioral Questions:** Prepare for common behavioral and HR interview questions.
- **Skill Gap Analysis:** Identify skills that need improvement according to the target job role.
- **Preparation Roadmap:** Get a structured learning and preparation plan.
- **Resume Assistance:** Generate resume content based on provided professional information.
- **PDF Downloads:** Download interview reports and generated resumes.
- **Email OTP Authentication:** Secure account verification through email OTP.
- **Report History:** Access previously generated interview reports.
- **Responsive Interface:** Dark-themed interface designed for desktop, tablet, and mobile devices.

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- SCSS
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- PDFKit / Puppeteer
- PDF parsing

### AI Integration
- Google Gemini API
- Gemini Flash Lite model

### Email Service
- Brevo API for email OTP delivery

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## Project Structure

```text
PrepWise-AI/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── features/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── style/
│   │   └── App.jsx
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── middlewares/
│   ├── package.json
│   └── server.js
│
└── README.md
```

*Note: The structure above represents the main project organization; individual filenames may vary.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Priyansh24977/prepwise.git
cd prepwise
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

Configure the following environment variables:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GEMINI_API_KEY=your_gemini_api_key

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=PrepWise AI

FRONTEND_URL=http://localhost:5173
FRONTEND_URLS=http://localhost:5173
```

Use the actual variable names expected by your backend configuration. Never commit real credentials or `.env` files to GitHub.

Start the backend:

```bash
npm start
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file if required by your frontend configuration.

For a local backend, configure:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Production Build

Build the frontend:

```bash
cd frontend
npm run build
```

Start the backend:

```bash
cd backend
npm start
```

## Deployment

### Frontend – Vercel

1. Connect the GitHub repository to Vercel.
2. Select `frontend` as the Root Directory.
3. Choose Vite as the framework.
4. Set the build command to `npm run build`.
5. Set the output directory to `dist`.
6. Configure the required frontend environment variables.

### Backend – Render

1. Create a new Web Service.
2. Connect the GitHub repository.
3. Set `backend` as the Root Directory.
4. Set the build command to `npm install`.
5. Set the start command to `npm start`.
6. Add the required backend environment variables.

MongoDB Atlas is used for cloud database storage.

## Security

- JWT-based authentication.
- Email OTP verification.
- Environment variables for sensitive credentials.
- Backend API protection through authentication middleware.
- CORS configuration for frontend access.

**Important:** Never upload API keys, database credentials, JWT secrets, or other sensitive environment variables to a public repository.

## Future Improvements

- Real-time mock interview sessions.
- AI-powered resume scoring.
- Voice-based interview practice.
- Advanced performance analytics.
- More personalized learning recommendations.
- Additional interview categories and job roles.

## Author

**Priyansh Dwivedi**

GitHub: [Priyansh24977](https://github.com/Priyansh24977)

## License

This project is developed for educational and practical learning purposes.