import "dotenv/config";

import app from "../app.ts";
import { connectToMongoDB } from "./db.ts";

const port = process.env.PORT || 5000;

await connectToMongoDB();
app.listen(port, () => console.log(`MentorLagbe API running on port ${port}`));