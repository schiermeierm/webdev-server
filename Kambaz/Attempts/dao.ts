import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AttemptsDao() {
  const findAttemptsForQuizAndUser = (quizId, userId) =>
    model.find({ quiz: quizId, user: userId }).sort({ attemptNumber: 1 }).lean();
  const findAttemptsForCourseAndUser = (courseId, userId) =>
    model.find({ course: courseId, user: userId }).sort({ attemptNumber: 1 }).lean();
  const findAttemptsForQuiz = (quizId) =>
    model.find({ quiz: quizId }).sort({ attemptNumber: 1 }).lean();
  const countAttempts = (quizId, userId) => model.countDocuments({ quiz: quizId, user: userId });
  const createAttempt = (attempt) => model.create({ ...attempt, _id: uuidv4() });
  const deleteAttemptsForQuiz = (quizId) => model.deleteMany({ quiz: quizId });
  const deleteAttemptsForCourse = (courseId) => model.deleteMany({ course: courseId });
  return {
    findAttemptsForQuizAndUser,
    findAttemptsForCourseAndUser,
    findAttemptsForQuiz,
    countAttempts,
    createAttempt,
    deleteAttemptsForQuiz,
    deleteAttemptsForCourse,
  };
}
