import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId) => model.find({ course: courseId });
  const findAssignmentById = (assignmentId) => model.findById(assignmentId);
  const createAssignment = (assignment) => {
    const { _id, ...rest } = assignment;
    return model.create({ ...rest, _id: uuidv4() });
  };
  const updateAssignment = (assignmentId, assignmentUpdates) => {
    const { _id, ...updates } = assignmentUpdates;
    return model.findByIdAndUpdate(assignmentId, { $set: updates }, { returnDocument: "after" });
  };
  const deleteAssignment = (assignmentId) => model.deleteOne({ _id: assignmentId });
  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
