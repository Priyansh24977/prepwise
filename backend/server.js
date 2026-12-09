import dotenv from 'dotenv';
dotenv.config();

import app from './src/app.js';
import connectToDB from './src/config/database.js';

const PORT = Number(process.env.PORT || 8080);

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing from backend/.env.');
  }

  await connectToDB();
  app.listen(PORT, '0.0.0.0', () => console.log(`PrepWise server listening on port ${PORT}`));
}

startServer().catch((error) => {
  console.error('Backend startup failed:', error.message);
  process.exit(1);
});
