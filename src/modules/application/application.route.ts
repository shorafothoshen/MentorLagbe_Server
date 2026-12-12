import { Router } from "express";

import { applications, tuitions } from "../../config/db.ts";
import { HttpError } from "../../middlewares/errorHandler.ts";
import { verifyStudent, verifyTutor } from "../../middlewares/verifyRole.ts";
import { verifyToken } from "../../middlewares/verifyToken.ts";
import { readText, toObjectId } from "../../utils/validate.ts";
import type { Application } from "../../types/databseCollectionsTypes.ts";

const router = Router();

router.post("/", verifyToken, verifyStudent, async (request, response) => {
  const body = request.body ?? {};
  const { email, name } = request.user!;

  const tuition = await tuitions.findOne({
    _id: toObjectId(body.tuitionId),
    approvalStatus: "Approved",
    isActive: true,
  });
  if (!tuition) {
    throw new HttpError(404, "Tuition not found.");
  }

  const application: Application = {
    tuitionId: tuition._id,
    tuitionTitle: tuition.title,
    subject: tuition.subject,
    monthlyFee: tuition.monthlyFee,
    tutorEmail: tuition.tutorEmail,
    studentName: name,
    studentEmail: email,
    studentPhone: readText(body.studentPhone, "studentPhone", 20),
    preferredSchedule: readText(body.preferredSchedule, "preferredSchedule", 200),
    studentNote: readText(body.studentNote, "studentNote", 1000, false),
    status: "Pending",
    appliedAt: new Date(),
  };

  // the unique index on (tuitionId, studentEmail) rejects a duplicate application
  let result;
  try {
    result = await applications.insertOne(application);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new HttpError(
        409,
        "You have already applied to this tuition. Track its status from My Applications.",
      );
    }
    throw error;
  }

  response.status(201).json({ _id: result.insertedId, ...application });
});

router.get("/my", verifyToken, verifyStudent, async (request, response) => {
  const result = await applications
    .find({ studentEmail: request.user!.email })
    .sort({ appliedAt: -1 })
    .toArray();
  response.json(result);
});

router.get("/applicants", verifyToken, verifyTutor, async (request, response) => {
  const result = await applications
    .find({ tutorEmail: request.user!.email })
    .sort({ appliedAt: -1 })
    .toArray();
  response.json(result);
});

// a student can cancel only their own application, and only while it is pending
router.delete("/:id", verifyToken, verifyStudent, async (request, response) => {
  const result = await applications.deleteOne({
    _id: toObjectId(request.params.id),
    studentEmail: request.user!.email,
    status: "Pending",
  });
  if (!result.deletedCount) {
    throw new HttpError(404, "Pending application not found.");
  }
  response.json({ message: "Application cancelled." });
});

router.patch("/:id/status", verifyToken, verifyTutor, async (request, response) => {
  const status = request.body?.status;
  if (status !== "Accepted" && status !== "Rejected") {
    throw new HttpError(400, "status must be accepted or rejected.");
  }

  const result = await applications.updateOne(
    { _id: toObjectId(request.params.id), tutorEmail: request.user!.email },
    { $set: { status } },
  );
  if (!result.matchedCount) {
    throw new HttpError(404, "Application not found.");
  }
  response.json({ message: "Application status updated." });
});

export default router;