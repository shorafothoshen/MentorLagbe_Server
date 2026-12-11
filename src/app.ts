import cors from "cors";
import express, {type Request, type Response} from "express";
import helmet from "helmet";

import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.ts";
import apiRouter from "./routes/index.ts";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));

app.use(express.json({ limit: "100kb" }));

app.get("/", (_request:Request, response:Response) => {
  response.send("MentorLagbe API is running");
});

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;