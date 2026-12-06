import model from "./model";
import UserModel from "../Users/model";

export default function EnrollmentsDao() {
  const findEnrollmentsForUser = (userId) => model.find({ user: userId });
  const findCourseIdsForUser = async (userId) =>
    (await model.find({ user: userId }, { course: 1 })).map((e) => e.course);
  const findUsersForCourse = async (courseId) => {
    const userIds = (await model.find({ course: courseId }, { user: 1 })).map((e) => e.user);
    return UserModel.find({ _id: { $in: userIds } });
  };
  const enrollUserInCourse = (userId, courseId) =>
    model.updateOne(
      { _id: `${userId}-${courseId}` },
      { $setOnInsert: { user: userId, course: courseId, status: "ENROLLED", enrollmentDate: new Date() } },
      { upsert: true },
    );
  const unenrollUserFromCourse = (userId, courseId) =>
    model.deleteMany({ user: userId, course: courseId });
  const unenrollAllUsersFromCourse = (courseId) => model.deleteMany({ course: courseId });
  const unenrollUserFromAllCourses = (userId) => model.deleteMany({ user: userId });
  return {
    findEnrollmentsForUser,
    findCourseIdsForUser,
    findUsersForCourse,
    enrollUserInCourse,
    unenrollUserFromCourse,
    unenrollAllUsersFromCourse,
    unenrollUserFromAllCourses,
  };
}
