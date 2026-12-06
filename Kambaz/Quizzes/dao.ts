import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function QuizzesDao() {
  const findQuizzesForCourse = (courseId) => model.find({ course: courseId }).lean();
  const findPublishedQuizzesForCourse = (courseId) =>
    model.find({ course: courseId, published: true }).lean();
  const findQuizById = (quizId) => model.findById(quizId).lean();
  const createQuiz = (quiz) => {
    const { _id, createdAt, updatedAt, ...rest } = quiz;
    return model.create({ ...rest, _id: uuidv4() });
  };
  const updateQuiz = (quizId, quizUpdates) => {
    const { _id, course, createdAt, updatedAt, ...updates } = quizUpdates;
    return model
      .findByIdAndUpdate(quizId, { $set: updates }, { returnDocument: "after", runValidators: true })
      .lean();
  };
  const deleteQuiz = (quizId) => model.deleteOne({ _id: quizId });
  const deleteQuizzesForCourse = (courseId) => model.deleteMany({ course: courseId });
  return {
    findQuizzesForCourse,
    findPublishedQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    deleteQuizzesForCourse,
  };
}
