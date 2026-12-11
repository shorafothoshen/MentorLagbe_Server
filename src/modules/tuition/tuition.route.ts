import { Router } from "express";
import type { Filter } from "mongodb";

import { tuitions, users } from "../../config/db.ts";
import { HttpError } from "../../middlewares/errorHandler.ts";
import { verifyTutor } from "../../middlewares/verifyRole.ts";
import { verifyToken } from "../../middlewares/verifyToken.ts";
import { readNumber, readText, toObjectId } from "../../utils/validate.ts";
import type { Tuition } from "../../types/databseCollectionsTypes.ts";

export type TuitionInput = Omit<
  Tuition,
  "tutorName" | "tutorEmail" | "approvalStatus" | "isActive" | "createdAt"
>;


const router = Router();

const FREE_TUITION_LIMIT = 2;

function readTuitionBody(body: unknown): TuitionInput {
  const data = (body ?? {}) as Record<string, unknown>;

  const mode = data.mode;
  if (mode !== "Online" && mode !== "Offline") {
    throw new HttpError(400, "mode must be Online or Offline.");
  }

  const bannerImage = readText(data.bannerImage, "bannerImage", 500);
  if (!bannerImage.startsWith("https://")) {
    throw new HttpError(400, "bannerImage must be an https URL.");
  }

  return {
    title: readText(data.title, "title", 120),
    subject: readText(data.subject, "subject", 60),
    classLevel: readText(data.classLevel, "classLevel", 60),
    mode,
    location: readText(data.location, "location", 120),
    monthlyFee: readNumber(data.monthlyFee, "monthlyFee", 1, 1_000_000),
    daysPerWeek: readNumber(data.daysPerWeek, "daysPerWeek", 1, 7),
    bannerImage,
    description: readText(data.description, "description", 3000),
  };
}

// Browse Tuitions: server-side search, filter and pagination
router.get("/", async (request, response) => {
  const { search, subject, classLevel, mode } = request.query;
  const page = Math.max(Number(request.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(request.query.limit) || 9, 1), 50);

  const filter: Filter<Tuition> = { approvalStatus: "Approved", isActive: true };

  if (typeof subject === "string" && subject) filter.subject = subject;
  if (typeof classLevel === "string" && classLevel) filter.classLevel = classLevel;
  if (mode === "Online" || mode === "Offline") filter.mode = mode;

  if (typeof search === "string" && search) {
    const pattern = search.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: pattern, $options: "i" } },
      { subject: { $regex: pattern, $options: "i" } },
    ];
  }

  const [data, total] = await Promise.all([
    tuitions
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    tuitions.countDocuments(filter),
  ]);

  response.json({ data, total, page, totalPages: Math.ceil(total / limit) });
});

// must stay above "/:id"
router.get("/my", verifyToken, verifyTutor, async (request, response) => {
  const result = await tuitions
    .find({ tutorEmail: request.user!.email })
    .sort({ createdAt: -1 })
    .toArray();
  response.json(result);
});

router.get("/:id", async (request, response) => {
  const tuition = await tuitions.findOne({
    _id: toObjectId(request.params.id),
    approvalStatus: "Approved",
    isActive: true,
  });
  if (!tuition) {
    throw new HttpError(404, "Tuition not found.");
  }

  const tutor = await users.findOne(
    { email: tuition.tutorEmail },
    { projection: { _id: 0, name: 1, image: 1, bio: 1, plan: 1 } },
  );

  response.json({ ...tuition, tutor });
});

router.post("/", verifyToken, verifyTutor, async (request, response) => {
  const { email, name } = request.user!;

  const owner = await users.findOne({ email });
  if (owner?.plan !== "pro") {
    const posted = await tuitions.countDocuments({ tutorEmail: email });
    if (posted >= FREE_TUITION_LIMIT) {
      throw new HttpError(
        403,
        `Free plan allows ${FREE_TUITION_LIMIT} tuition posts. Upgrade to Pro for unlimited posts.`,
      );
    }
  }

  const tuition: Tuition = {
    ...readTuitionBody(request.body),
    tutorName: name,
    tutorEmail: email,
    approvalStatus: "Pending",
    isActive: true,
    createdAt: new Date(),
  };

  const result = await tuitions.insertOne(tuition);
  response.status(201).json({ _id: result.insertedId, ...tuition });
});

router.patch("/:id", verifyToken, verifyTutor, async (request, response) => {
  const result = await tuitions.updateOne(
    { _id: toObjectId(request.params.id), tutorEmail: request.user!.email },
    { $set: readTuitionBody(request.body) },
  );
  if (!result.matchedCount) {
    throw new HttpError(404, "Tuition not found.");
  }
  response.json({ message: "Tuition updated." });
});

// Active / Closed switch
router.patch("/:id/toggle", verifyToken, verifyTutor, async (request, response) => {
  const result = await tuitions.updateOne(
    { _id: toObjectId(request.params.id), tutorEmail: request.user!.email },
    [{ $set: { isActive: { $not: "$isActive" } } }],
  );
  if (!result.matchedCount) {
    throw new HttpError(404, "Tuition not found.");
  }
  response.json({ message: "Tuition status updated." });
});

router.delete("/:id", verifyToken, verifyTutor, async (request, response) => {
  const result = await tuitions.deleteOne({
    _id: toObjectId(request.params.id),
    tutorEmail: request.user!.email,
  });
  if (!result.deletedCount) {
    throw new HttpError(404, "Tuition not found.");
  }
  response.json({ message: "Tuition deleted." });
});

export default router;