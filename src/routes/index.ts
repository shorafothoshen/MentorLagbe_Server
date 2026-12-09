import { Router } from "express"

import adminRouter from "../modules/admin/admin.route.ts"
import applicationRouter from "../modules/application/application.route.ts"
import tuitionRouter from "../modules/tuition/tuition.route.ts"

const apiRouter = Router()

apiRouter.use("/applications", applicationRouter)
apiRouter.use("/tuitions", tuitionRouter)
apiRouter.use("/admin", adminRouter)

export default apiRouter
