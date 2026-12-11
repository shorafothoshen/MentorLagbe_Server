import cors from "cors";
import express, {type Request, type Response} from "express";
import helmet from "helmet";

import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.ts";
import adminRoutes from "./modules/admin/admin.route.ts";
import applicationRoutes from "./modules/application/application.route.ts";
import bookmarkRoutes from "./modules/bookmark/bookmark.route.ts";
import homeRoutes from "./modules/home/home.route.ts";
import paymentRoutes from "./modules/payment/payment.route.ts";
import tuitionRoutes from "./modules/tuition/tuition.route.ts";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));

app.use(express.json({ limit: "100kb" }));

app.get("/", (_request:Request, response:Response) => {
  response.send("MentorLagbe API is running");
});

app.use("/api/home", homeRoutes);
app.use("/api/tuitions", tuitionRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;