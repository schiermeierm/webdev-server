import QuizzesDao from "./dao";
import AttemptsDao from "../Attempts/dao";
import UserModel from "../Users/model";
import { answerKey, grade, totalPoints, withoutAnswerKey } from "./grading";

const EDITOR_ROLES = ["FACULTY", "ADMIN", "TA"];
const currentUserOf = (req) => req.session?.["currentUser"];
const canEdit = (user) => !!user && EDITOR_ROLES.includes(user.role);

// Before Available Date: not yet open. After Until Date: closed.
export function availability(quiz, now = new Date()) {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) return "NOT_AVAILABLE_YET";
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "CLOSED";
  return "AVAILABLE";
}

const attemptsAllowed = (quiz) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

const showKey = (quiz) => {
  if (quiz.showCorrectAnswers === "NEVER") return false;
  if (quiz.showCorrectAnswers === "AFTER_DUE_DATE") {
    return !!quiz.dueDate && new Date() > new Date(quiz.dueDate);
  }
  return true;
};

export default function QuizRoutes(app) {
  const quizzes = QuizzesDao();
  const attempts = AttemptsDao();

  const requireEditor = (req, res, next) => {
    const user = currentUserOf(req);
    if (!user) {
      res.status(401).json({ message: "Sign in first" });
      return;
    }
    if (!canEdit(user)) {
      res.status(403).json({ message: "Only faculty can change quizzes" });
      return;
    }
    next();
  };
  const requireUser = (req, res, next) => {
    if (!currentUserOf(req)) {
      res.status(401).json({ message: "Sign in first" });
      return;
    }
    next();
  };

  // Faculty see every quiz; students only published ones, without the answer key.
  const findQuizzesForCourse = async (req, res) => {
    const user = currentUserOf(req);
    if (canEdit(user)) {
      res.json(await quizzes.findQuizzesForCourse(req.params.courseId));
      return;
    }
    const published = await quizzes.findPublishedQuizzesForCourse(req.params.courseId);
    res.json(published.map(withoutAnswerKey));
  };
  const createQuizForCourse = async (req, res) => {
    const quiz = await quizzes.createQuiz({ ...req.body, course: req.params.courseId });
    res.json(quiz);
  };
  const findQuizById = async (req, res) => {
    const quiz = await quizzes.findQuizById(req.params.quizId);
    const user = currentUserOf(req);
    if (!quiz || (!canEdit(user) && !quiz.published)) {
      res.status(404).json({ message: `Quiz ${req.params.quizId} not found` });
      return;
    }
    res.json(canEdit(user) ? quiz : withoutAnswerKey(quiz));
  };
  const updateQuiz = async (req, res) => {
    try {
      const quiz = await quizzes.updateQuiz(req.params.quizId, req.body);
      if (!quiz) {
        res.status(404).json({ message: `Quiz ${req.params.quizId} not found` });
        return;
      }
      res.json(quiz);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  };
  const deleteQuiz = async (req, res) => {
    await attempts.deleteAttemptsForQuiz(req.params.quizId);
    res.json(await quizzes.deleteQuiz(req.params.quizId));
  };

  // Faculty preview: graded like a real attempt, but nothing is stored.
  const previewQuiz = async (req, res) => {
    const quiz = await quizzes.findQuizById(req.params.quizId);
    if (!quiz) {
      res.status(404).json({ message: `Quiz ${req.params.quizId} not found` });
      return;
    }
    const result = grade(quiz, req.body?.answers ?? {});
    res.json({ ...result, submittedAt: new Date(), answerKey: answerKey(quiz) });
  };

  const submitAttempt = async (req, res) => {
    const user = currentUserOf(req);
    const quiz = await quizzes.findQuizById(req.params.quizId);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: `Quiz ${req.params.quizId} not found` });
      return;
    }
    const status = availability(quiz);
    if (status !== "AVAILABLE") {
      res.status(403).json({
        message: status === "CLOSED" ? "This quiz is closed" : "This quiz is not available yet",
      });
      return;
    }
    if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return;
    }
    const used = await attempts.countAttempts(quiz._id, user._id);
    const allowed = attemptsAllowed(quiz);
    if (used >= allowed) {
      res.status(403).json({ message: `No attempts left (${used} of ${allowed} used)` });
      return;
    }
    const result = grade(quiz, req.body?.answers ?? {});
    try {
      const attempt = await attempts.createAttempt({
        ...result,
        quiz: quiz._id,
        course: quiz.course,
        user: user._id,
        attemptNumber: used + 1,
      });
      res.json(attempt);
    } catch {
      // Two submissions raced for the same attempt number.
      res.status(409).json({ message: "This attempt was already submitted" });
    }
  };

  const checkAccessCode = async (req, res) => {
    const quiz = await quizzes.findQuizById(req.params.quizId);
    if (!quiz || !quiz.published) {
      res.status(404).json({ message: `Quiz ${req.params.quizId} not found` });
      return;
    }
    if (quiz.accessCode && req.body?.accessCode !== quiz.accessCode) {
      res.status(403).json({ message: "Incorrect access code" });
      return;
    }
    res.json({ ok: true });
  };

  // The signed-in user's attempts on one quiz: how many are used and the last one.
  const findMyAttemptsForQuiz = async (req, res) => {
    const user = currentUserOf(req);
    const quiz = await quizzes.findQuizById(req.params.quizId);
    if (!quiz) {
      res.status(404).json({ message: `Quiz ${req.params.quizId} not found` });
      return;
    }
    const mine = await attempts.findAttemptsForQuizAndUser(quiz._id, user._id);
    const latest = mine.at(-1) ?? null;
    res.json({
      attemptsUsed: mine.length,
      attemptsAllowed: attemptsAllowed(quiz),
      latest,
      answerKey: latest && showKey(quiz) ? answerKey(quiz) : null,
    });
  };

  // Faculty view: one row per student who took the quiz, with their last attempt.
  const findResultsForQuiz = async (req, res) => {
    const all = await attempts.findAttemptsForQuiz(req.params.quizId);
    const byUser = new Map();
    for (const attempt of all) {
      const row = byUser.get(attempt.user) ?? { attemptsUsed: 0, latest: null };
      row.attemptsUsed += 1;
      row.latest = attempt; // sorted by attemptNumber, so the last one wins
      byUser.set(attempt.user, row);
    }
    const users = await UserModel.find({ _id: { $in: [...byUser.keys()] } })
      .select("firstName lastName username")
      .lean();
    const results = [...byUser.entries()].map(([userId, { attemptsUsed, latest }]) => {
      const user = users.find((u) => u._id === userId);
      return {
        user: {
          _id: userId,
          username: user?.username ?? "(deleted user)",
          firstName: user?.firstName ?? "",
          lastName: user?.lastName ?? "",
        },
        attemptsUsed,
        score: latest.score,
        totalPoints: latest.totalPoints,
        submittedAt: latest.submittedAt,
      };
    });
    results.sort((a, b) =>
      `${a.user.lastName} ${a.user.firstName} ${a.user.username}`.localeCompare(
        `${b.user.lastName} ${b.user.firstName} ${b.user.username}`,
      ),
    );
    res.json(results);
  };

  // The signed-in user's last attempt on each quiz of a course, for the Quiz List.
  const findMyLatestAttemptsForCourse = async (req, res) => {
    const user = currentUserOf(req);
    const mine = await attempts.findAttemptsForCourseAndUser(req.params.courseId, user._id);
    const latestByQuiz = new Map();
    for (const attempt of mine) latestByQuiz.set(attempt.quiz, attempt);
    res.json(
      [...latestByQuiz.values()].map(({ quiz, score, totalPoints, attemptNumber, submittedAt }) => ({
        quiz,
        score,
        totalPoints,
        attemptNumber,
        submittedAt,
      })),
    );
  };

  // Register the fixed path before /api/courses/:courseId/quizzes/:anything routes.
  app.get("/api/courses/:courseId/quizzes/attempts/current", requireUser, findMyLatestAttemptsForCourse);
  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", requireEditor, createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", requireEditor, updateQuiz);
  app.delete("/api/quizzes/:quizId", requireEditor, deleteQuiz);
  app.post("/api/quizzes/:quizId/preview", requireEditor, previewQuiz);
  app.post("/api/quizzes/:quizId/access", requireUser, checkAccessCode);
  app.post("/api/quizzes/:quizId/attempts", requireUser, submitAttempt);
  app.get("/api/quizzes/:quizId/attempts/current", requireUser, findMyAttemptsForQuiz);
  app.get("/api/quizzes/:quizId/results", requireEditor, findResultsForQuiz);
}

export { totalPoints };
