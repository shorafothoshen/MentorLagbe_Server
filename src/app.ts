import cors from "cors"
import "dotenv/config"
import express from "express"

import apiRouter from "./routes/index.ts"

const app = express()

app.use(cors())
app.use(express.json())

app.use("/api", apiRouter)

export default app

