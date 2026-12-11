import { Router } from "express";
import { users, tuitions, payments } from "../../config/db.ts";
import { HttpError } from "../../middlewares/errorHandler.ts";
import { verifyAdmin } from "../../middlewares/verifyRole.ts";
import { verifyToken } from "../../middlewares/verifyToken.ts";
import { toObjectId } from "../../utils/validate.ts";
import type { UserRole } from "../../types/databseCollectionsTypes.ts";


const router = Router();

const ROLES: UserRole[] = ["student", "tutor", "admin"];

router.use(verifyToken, verifyAdmin);

router.get("/stats", async (_request, response) => {
  const [totalUsers, totalTutors, pendingTuitions, approvedTuitions, revenue] =
    await Promise.all([
      users.countDocuments(),
      users.countDocuments({ role: "tutor" }),
      tuitions.countDocuments({ approvalStatus: "Pending" }),
      tuitions.countDocuments({ approvalStatus: "Approved" }),
      payments
        .aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: "$amount" } } }])
        .toArray(),
    ]);

  response.json({
    totalUsers,
    totalTutors,
    pendingTuitions,
    approvedTuitions,
    totalRevenue: revenue[0]?.total ?? 0,
  });
});

router.get("/users", async (_request, response) => {
  const result = await users.find().sort({ createdAt: -1 }).toArray();
  response.json(result);
});

router.patch("/users/:id/role", async (request, response) => {
  const role = request.body?.role;
  if (!ROLES.includes(role)) {
    throw new HttpError(400, "role must be student, tutor or admin.");
  }

  // an admin cannot change their own role
  const result = await users.updateOne(
    { _id: toObjectId(request.params.id), email: { $ne: request.user!.email } },
    { $set: { role } },
  );
  if (!result.matchedCount) {
    throw new HttpError(404, "User not found, or you cannot change your own role.");
  }
  response.json({ message: "User role updated." });
});

router.get("/tuitions", async (_request, response) => {
  const result = await tuitions.find().sort({ createdAt: -1 }).toArray();
  response.json(result);
});

router.patch("/tuitions/:id/status", async (request, response) => {
  const approvalStatus = request.body?.approvalStatus;
  if (approvalStatus !== "Approved" && approvalStatus !== "Rejected") {
    throw new HttpError(400, "approvalStatus must be Approved or Rejected.");
  }

  const result = await tuitions.updateOne(
    { _id: toObjectId(request.params.id) },
    { $set: { approvalStatus } },
  );
  if (!result.matchedCount) {
    throw new HttpError(404, "Tuition not found.");
  }
  response.json({ message: "Tuition status updated." });
});

router.get("/transactions", async (_request, response) => {
  const result = await payments.find().sort({ paidAt: -1 }).toArray();
  response.json(result);
});

export default router;