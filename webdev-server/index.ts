import cors from "cors";
import "dotenv/config";
import express from "express";
import session from "express-session";
import Hello from "./Hello";
import db from "./Kambaz/Database";
import CourseRoutes from "./Kambaz/Courses/routes";
import UserRoutes from "./Kambaz/Users/routes";
import Lab5 from "./Lab5";
const app = express();
app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  }),
);
const sessionOptions = {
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
UserRoutes(app, db);
CourseRoutes(app, db);
app.listen(process.env.PORT || 4000);
Lab5(app);
Hello(app);
