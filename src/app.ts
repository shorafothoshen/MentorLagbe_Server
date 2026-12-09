import cors from "cors"
import "dotenv/config"
import express from "express"

import apiRouter from "./routes/index.ts"

const app = express()

app.use(cors())
app.use(express.json())

app.use("/api", apiRouter)

app.get("/health", (_request, response) => {
  response.json({ status: "ok" })
})

const port = Number(process.env.PORT ?? 5000)

app.listen(port, () => {
  console.log(`MentorLagbe server listening on port ${port}`)
})
