import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();

  const findAssignmentsForCourse = async (req, res) => {
    res.json(await dao.findAssignmentsForCourse(req.params.courseId));
  };
  const findAssignmentById = async (req, res) => {
    const assignment = await dao.findAssignmentById(req.params.assignmentId);
    if (!assignment) {
      res.status(404).json({ message: `Assignment ${req.params.assignmentId} not found` });
      return;
    }
    res.json(assignment);
  };
  const createAssignmentForCourse = async (req, res) => {
    res.json(await dao.createAssignment({ ...req.body, course: req.params.courseId }));
  };
  const updateAssignment = async (req, res) => {
    const assignment = await dao.updateAssignment(req.params.assignmentId, req.body);
    if (!assignment) {
      res.status(404).json({ message: `Unable to update assignment ${req.params.assignmentId}` });
      return;
    }
    res.json(assignment);
  };
  const deleteAssignment = async (req, res) => {
    res.json(await dao.deleteAssignment(req.params.assignmentId));
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.get("/api/assignments/:assignmentId", findAssignmentById);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
