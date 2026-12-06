import mongoose from "mongoose";

const choiceSchema = new mongoose.Schema(
  {
    _id: String,
    text: String,
    correct: { type: Boolean, default: false },
  },
  { _id: false },
);

// Questions are embedded in their quiz: they are always read and saved with it.
const questionSchema = new mongoose.Schema(
  {
    _id: String,
    type: {
      type: String,
      enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"],
      default: "MULTIPLE_CHOICE",
    },
    title: { type: String, default: "New Question" },
    points: { type: Number, default: 1 },
    question: { type: String, default: "" },
    choices: { type: [choiceSchema], default: [] }, // MULTIPLE_CHOICE
    correctAnswer: { type: Boolean, default: true }, // TRUE_FALSE
    answers: { type: [String], default: [] }, // FILL_IN_BLANK: every accepted answer
    caseInsensitive: { type: Boolean, default: true }, // FILL_IN_BLANK
  },
  { _id: false },
);

const quizSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, ref: "CourseModel", required: true },
    title: { type: String, default: "Unnamed Quiz" },
    description: { type: String, default: "" },
    quizType: {
      type: String,
      enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
      default: "GRADED_QUIZ",
    },
    assignmentGroup: {
      type: String,
      enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
      default: "QUIZZES",
    },
    shuffleAnswers: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 }, // minutes; 0 means no limit
    multipleAttempts: { type: Boolean, default: false },
    howManyAttempts: { type: Number, default: 1 },
    showCorrectAnswers: {
      type: String,
      enum: ["IMMEDIATELY", "AFTER_DUE_DATE", "NEVER"],
      default: "IMMEDIATELY",
    },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockQuestionsAfterAnswering: { type: Boolean, default: false },
    dueDate: { type: String, default: "" }, // "YYYY-MM-DDTHH:mm"
    availableDate: { type: String, default: "" },
    untilDate: { type: String, default: "" },
    published: { type: Boolean, default: false },
    questions: { type: [questionSchema], default: [] },
  },
  { collection: "quizzes", timestamps: true },
);
export default quizSchema;
