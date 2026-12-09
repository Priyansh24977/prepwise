import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  registerUserController,
  sendOtpController,
  registerWithOtpController,
  loginUserController,
  logoutUserController,
  getmeController,
} from '../controllers/auth.controller.js';
import authUser from '../middlewares/auth.middlewares.js';

const authRouter = express.Router();
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 4,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many verification-code requests. Please wait 15 minutes.' },
});
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please wait 15 minutes.' },
});

authRouter.post('/send-otp', otpLimiter, sendOtpController);
authRouter.post('/register-with-otp', otpLimiter, registerWithOtpController);
authRouter.post('/register', registerUserController);
authRouter.post('/login', loginLimiter, loginUserController);
authRouter.get('/logout', logoutUserController);
authRouter.get('/getme', authUser, getmeController);

export default authRouter;
