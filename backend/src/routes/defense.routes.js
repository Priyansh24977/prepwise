import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import authUser from '../middlewares/auth.middlewares.js';
import { createSession,nextQuestion,submitAnswer,getSession } from '../controllers/defense.controller.js';
const router=Router();const limiter=rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false,message:{message:'Too many Defense Mode requests. Try again in 15 minutes.'}});
router.use(authUser,limiter);router.post('/sessions',createSession);router.post('/sessions/:id/question',nextQuestion);router.post('/sessions/:id/answer',submitAnswer);router.get('/sessions/:id',getSession);export default router;
