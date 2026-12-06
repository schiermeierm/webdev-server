import { v4 as uuidv4 } from "uuid";
import model from "./model";
import ModuleModel from "../Modules/model";
import AssignmentModel from "../Assignments/model";
import QuizModel from "../Quizzes/model";
import AttemptModel from "../Attempts/model";
import EnrollmentsDao from "../Enrollments/dao";

export default function CoursesDao() {
  const enrollmentsDao = EnrollmentsDao();
  const findAllCourses = () => model.find();
  const findCourseById = (courseId) => model.findById(courseId);
  const findCoursesForEnrolledUser = async (userId) => {
    const courseIds = await enrollmentsDao.findCourseIdsForUser(userId);
    return model.find({ _id: { $in: courseIds } });
  };
  const createCourse = (course) => {
    const { _id, ...rest } = course;
    return model.create({ ...rest, _id: uuidv4() });
  };
  const updateCourse = async (courseId, courseUpdates) => {
    const { _id, ...updates } = courseUpdates;
    return model.findByIdAndUpdate(courseId, { $set: updates }, { returnDocument: "after" });
  };
  const deleteCourse = async (courseId) => {
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    await ModuleModel.deleteMany({ course: courseId });
    await AssignmentModel.deleteMany({ course: courseId });
    await QuizModel.deleteMany({ course: courseId });
    await AttemptModel.deleteMany({ course: courseId });
    return model.deleteOne({ _id: courseId });
  };
  return {
    findAllCourses,
    findCourseById,
    findCoursesForEnrolledUser,
    createCourse,
    updateCourse,
    deleteCourse,
  };
}
