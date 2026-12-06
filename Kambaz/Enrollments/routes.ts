import EnrollmentsDao from "./dao";

// Resolves "current" to the signed-in user's id; responds 401 when nobody is signed in.
function resolveUserId(req, res) {
  let { userId } = req.params;
  if (userId === "current") {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    userId = currentUser._id;
  }
  return userId;
}

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  const findEnrollmentsForUser = async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    res.json(await dao.findEnrollmentsForUser(userId));
  };
  const enrollUserInCourse = async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    await dao.enrollUserInCourse(userId, req.params.courseId);
    res.json(await dao.findEnrollmentsForUser(userId));
  };
  const unenrollUserFromCourse = async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    await dao.unenrollUserFromCourse(userId, req.params.courseId);
    res.json(await dao.findEnrollmentsForUser(userId));
  };
  const findUsersForCourse = async (req, res) => {
    res.json(await dao.findUsersForCourse(req.params.courseId));
  };

  app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
  app.post("/api/users/:userId/courses/:courseId", enrollUserInCourse);
  app.delete("/api/users/:userId/courses/:courseId", unenrollUserFromCourse);
  app.get("/api/courses/:courseId/users", findUsersForCourse);
}

export { resolveUserId };
