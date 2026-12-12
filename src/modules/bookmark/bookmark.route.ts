import { Router } from "express";

import { bookmarks, tuitions, users } from "../../config/db.ts";
import { HttpError } from "../../middlewares/errorHandler.ts";
import { verifyStudent } from "../../middlewares/verifyRole.ts";
import { verifyToken } from "../../middlewares/verifyToken.ts";
import { toObjectId } from "../../utils/validate.ts";

const router = Router();

const FREE_BOOKMARK_LIMIT = 5;

router.use(verifyToken, verifyStudent);

// returns the saved tuitions themselves
router.get("/", async (request, response) => {
  const result = await bookmarks
    .aggregate([
      { $match: { userEmail: request.user!.email } },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "tuitions",
          localField: "tuitionId",
          foreignField: "_id",
          as: "tuition",
        },
      },
      { $unwind: "$tuition" },
      { $replaceRoot: { newRoot: "$tuition" } },
    ])
    .toArray();
  response.json(result);
});

// Halka endpoint: client shudhu count jante chay (free limit check)
router.get("/count", async (request, response) => {
  const count = await bookmarks.countDocuments({
    userEmail: request.user!.email,
  });
  response.json({ count, limit: FREE_BOOKMARK_LIMIT });
});

router.post("/", async (request, response) => {
  const { email } = request.user!;
  const tuitionId = toObjectId(request.body?.tuitionId);

  const tuition = await tuitions.findOne({
    _id: tuitionId,
    approvalStatus: "Approved",
    isActive: true,
  });
  if (!tuition) {
    throw new HttpError(404, "Tuition not found.");
  }

  const student = await users.findOne({ email });
  if (student?.plan !== "pro") {
    const saved = await bookmarks.countDocuments({ userEmail: email });
    if (saved >= FREE_BOOKMARK_LIMIT) {
      throw new HttpError(
        403,
        `Free plan allows ${FREE_BOOKMARK_LIMIT} bookmarks. Upgrade to Pro for unlimited bookmarks.`,
      );
    }
  }

  // the unique index on (tuitionId, userEmail) rejects a duplicate bookmark
  await bookmarks.insertOne({ tuitionId, userEmail: email, createdAt: new Date() });
  response.status(201).json({ message: "Tuition saved." });
});

router.delete("/:tuitionId", async (request, response) => {
  const result = await bookmarks.deleteOne({
    tuitionId: toObjectId(request.params.tuitionId),
    userEmail: request.user!.email,
  });
  if (!result.deletedCount) {
    throw new HttpError(404, "Bookmark not found.");
  }
  response.json({ message: "Bookmark removed." });
});

export default router;