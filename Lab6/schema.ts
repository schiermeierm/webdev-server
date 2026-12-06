import mongoose from "mongoose";

const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
  },
  { collection: "todos", timestamps: true },
);
export default mongoose.model("TodoModel", todoSchema);
