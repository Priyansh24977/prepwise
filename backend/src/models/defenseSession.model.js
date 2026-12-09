import mongoose from 'mongoose';
const fileSchema = new mongoose.Schema({ path: String, content: String, size: Number }, { _id: false });
const evaluationSchema = new mongoose.Schema({ score: { type: Number, min: 0, max: 10 }, correctPoints: [String], missedPoints: [String], idealAnswer: String }, { _id: false });
const questionSchema = new mongoose.Schema({ question: String, filePath: String, topic: String, difficulty: { type: String, enum: ['easy','medium','hard'] }, answer: { type: String, default: '' }, evaluation: { type: evaluationSchema, default: null }, askedAt: { type: Date, default: Date.now } });
const schema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, repoUrl: { type: String, required: true }, repoName: String, files: [fileSchema], questions: [questionSchema], status: { type: String, enum: ['ready','completed'], default: 'ready' } }, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });
export default mongoose.model('DefenseSession', schema);
