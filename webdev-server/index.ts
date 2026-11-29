import cors from "cors";
import express from "express";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
const app = express();
app.use(cors());
app.listen(4000);
Lab5(app);
Hello(app);
