import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import Lab6 from "./Lab6/index";
import seedDatabase from "./Kambaz/Database/seed";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";
import QuizRoutes from "./Kambaz/Quizzes/routes";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
mongoose
  .connect(CONNECTION_STRING)
  .then(async () => {
    console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
    await seedDatabase();
  })
  .catch((error) => console.error("MongoDB connection failed:", error.message));

const app = express();

// CLIENT_URL may list several origins separated by commas,
// e.g. the Vercel ch6 preview URL and http://localhost:3000.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      // Requests without an Origin header (browser address bar, curl) are allowed.
      callback(null, !origin || allowedOrigins.includes(origin));
    },
  }),
);

const sessionOptions: session.SessionOptions = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}
app.use(session(sessionOptions));
app.use(express.json());

Lab5(app);
Lab6(app);
UserRoutes(app);
CourseRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
EnrollmentRoutes(app);
QuizRoutes(app);
Hello(app);

app.listen(process.env.PORT || 4000);
