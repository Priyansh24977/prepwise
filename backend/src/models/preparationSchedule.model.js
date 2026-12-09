import mongoose from 'mongoose';
const schema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, companyPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyPlan', required: true }, startDate: Date, endDate: Date, hoursPerDay: Number, days: [{ date: Date, focus: String, tasks: [{ title: String, durationMinutes: Number, done: { type: Boolean, default: false }, linkedPractice: String }] }] }, { timestamps: true });
export default mongoose.model('PreparationSchedule', schema);
