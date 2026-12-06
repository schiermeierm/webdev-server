import mongoose from "mongoose";
import TodoModel from "./schema";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app) {
  // Reports whether Mongoose is connected and whether the connection string is configured.
  app.get("/lab6/status", (req, res) => {
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const state = mongoose.connection.readyState;
    res.json({
      mongo: state === 1,
      state: STATES[state] ?? "unknown",
      connectionStringConfigured: configured,
      database: mongoose.connection.name || null,
      note: configured
        ? "DATABASE_CONNECTION_STRING is configured"
        : "DATABASE_CONNECTION_STRING not set; using local mongodb://127.0.0.1:27017/kambaz",
    });
  });

  // ?completed=true|false filters by completion
  app.get("/lab6/todos", async (req, res) => {
    const { completed } = req.query;
    const filter = completed === undefined ? {} : { completed: completed === "true" };
    res.json(await TodoModel.find(filter).sort({ createdAt: 1 }));
  });
  app.get("/lab6/todos/:id", async (req, res) => {
    const todo = mongoose.isValidObjectId(req.params.id) && (await TodoModel.findById(req.params.id));
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    res.json(todo);
  });
  app.post("/lab6/todos", async (req, res) => {
    const { title = "New Todo", description = "", completed = false } = req.body ?? {};
    res.json(await TodoModel.create({ title, description, completed }));
  });
  app.put("/lab6/todos/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    const { _id, ...updates } = req.body ?? {};
    const todo = await TodoModel.findByIdAndUpdate(req.params.id, { $set: updates }, { returnDocument: "after" });
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    res.json(todo);
  });
  app.delete("/lab6/todos/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    const result = await TodoModel.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    res.json(result);
  });
}
