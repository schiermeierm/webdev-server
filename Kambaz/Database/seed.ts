import courses from "./courses.json";
import modules from "./modules.json";
import assignments from "./assignments.json";
import users from "./users.json";
import enrollments from "./enrollments.json";
import CourseModel from "../Courses/model";
import ModuleModel from "../Modules/model";
import AssignmentModel from "../Assignments/model";
import UserModel from "../Users/model";
import EnrollmentModel from "../Enrollments/model";
import type { Model } from "mongoose";

// Fills each empty collection from the JSON files (the same data the book imports with Compass).
// Collections that already have documents are left alone, so this never overwrites work.
export default async function seedDatabase() {
  const collections: [Model<any>, object[]][] = [
    [CourseModel, courses],
    [ModuleModel, modules],
    [AssignmentModel, assignments],
    [UserModel, users],
    [EnrollmentModel, enrollments],
  ];
  for (const [model, documents] of collections) {
    if ((await model.estimatedDocumentCount()) === 0) {
      // ordered: false keeps inserting past a bad document (e.g. a duplicate username).
      try {
        await model.insertMany(documents, { ordered: false });
        console.log(`Seeded ${documents.length} documents into ${model.collection.name}`);
      } catch (error) {
        console.error(`Seeding ${model.collection.name} partly failed: ${error.message}`);
      }
    }
  }
}
