import { Router } from "express";

import adminRouter from "../modules/admin/admin.route.ts";
import applicationRouter from "../modules/application/application.route.ts";
import bookmarkRouter from "../modules/bookmark/bookmark.route.ts";
import homeRouter from "../modules/home/home.route.ts";
import paymentRouter from "../modules/payment/payment.route.ts";
import tuitionRouter from "../modules/tuition/tuition.route.ts";

const apiRouter = Router();

apiRouter.use("/applications", applicationRouter);
apiRouter.use("/bookmarks", bookmarkRouter);
apiRouter.use("/home", homeRouter);
apiRouter.use("/payments", paymentRouter);
apiRouter.use("/tuitions", tuitionRouter);
apiRouter.use("/admin", adminRouter);

export default apiRouter;
