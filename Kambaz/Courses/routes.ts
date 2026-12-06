import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import { resolveUserId } from "../Enrollments/routes";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const findAllCourses = async (req, res) => {
    res.json(await dao.findAllCourses());
  };
  const findCourseById = async (req, res) => {
    const course = await dao.findCourseById(req.params.courseId);
    if (!course) {
      res.status(404).json({ message: `Course ${req.params.courseId} not found` });
      return;
    }
    res.json(course);
  };
  const findCoursesForEnrolledUser = async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    res.json(await dao.findCoursesForEnrolledUser(userId));
  };
  // Creates a course; when someone is signed in, they are enrolled in it.
  const createCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const newCourse = await dao.createCourse(req.body);
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    }
    res.json(newCourse);
  };
  const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    const course = await dao.updateCourse(courseId, req.body);
    if (!course) {
      res.status(404).json({ message: `Unable to update course ${courseId}` });
      return;
    }
    res.json(course);
  };
  const deleteCourse = async (req, res) => {
    res.json(await dao.deleteCourse(req.params.courseId));
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourse);
  app.get("/api/courses/:courseId", findCourseById);
  app.put("/api/courses/:courseId", updateCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
}
