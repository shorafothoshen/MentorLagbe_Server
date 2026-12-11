import { Router } from "express";

import { tuitions, users } from "../../config/db.ts";

const router = Router();

const approvedAndActive = { approvalStatus: "Approved", isActive: true } as const;

// 6 latest approved tuitions for the home page
router.get("/featured", async (_request, response) => {
  const result = await tuitions
    .find(approvedAndActive)
    .sort({ createdAt: -1 })
    .limit(6)
    .toArray();
  response.json(result);
});

// counters for the stats section
router.get("/stats", async (_request, response) => {
  const [tutors, students, activeTuitions, subjects] = await Promise.all([
    users.countDocuments({ role: "tutor" }),
    users.countDocuments({ role: "student" }),
    tuitions.countDocuments(approvedAndActive),
    tuitions.distinct("subject", approvedAndActive),
  ]);

  response.json({ tutors, students, tuitions: activeTuitions, subjects: subjects.length });
});

export default router;