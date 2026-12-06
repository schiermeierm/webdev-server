import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    questionId: String,
    answer: { type: String, default: "" }, // choice id, "true"/"false", or the typed text
    correct: { type: Boolean, default: false },
    pointsEarned: { type: Number, default: 0 },
  },
  { _id: false },
);

// One document per submitted attempt; each student's attempts are stored separately.
const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel", required: true },
    course: { type: String, ref: "CourseModel" },
    user: { type: String, ref: "UserModel", required: true },
    attemptNumber: { type: Number, required: true },
    answers: { type: [answerSchema], default: [] },
    score: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { collection: "attempts" },
);
attemptSchema.index({ quiz: 1, user: 1, attemptNumber: 1 }, { unique: true });
export default attemptSchema;
