import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function ModulesDao() {
  const findModulesForCourse = (courseId) => model.find({ course: courseId });
  const createModule = (module) => {
    const { _id, ...rest } = module;
    return model.create({ lessons: [], description: "", ...rest, _id: uuidv4() });
  };
  const deleteModule = (moduleId) => model.deleteOne({ _id: moduleId });
  const updateModule = (moduleId, moduleUpdates) => {
    const { _id, ...updates } = moduleUpdates;
    return model.findByIdAndUpdate(moduleId, { $set: updates }, { returnDocument: "after" });
  };
  return { findModulesForCourse, createModule, deleteModule, updateModule };
}
