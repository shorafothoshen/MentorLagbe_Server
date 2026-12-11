import { Request, Response, Router } from "express";

import { payments } from "../../config/db.ts";
import { HttpError } from "../../middlewares/errorHandler.ts";
import { verifyToken } from "../../middlewares/verifyToken.ts";
import { verifyAdmin } from "../../middlewares/verifyRole.ts";
import type { Payment } from "../../types/databseCollectionsTypes.ts";

const router = Router();

// Frontend payment shesh howar por history save korar jnno
router.post("/", verifyToken, async (req: Request, res: Response) => {
  const { planName, amount, currency, transactionId, stripeSessionId } =
    req.body;

  if (!planName || amount === undefined || !transactionId || !stripeSessionId) {
    throw new HttpError(
      400,
      "planName, amount, transactionId and stripeSessionId are required."
    );
  }

  if (typeof amount !== "number" || amount <= 0) {
    throw new HttpError(400, "amount must be a positive number.");
  }

  // Same session duibar save hobe na
  const existing = await payments.findOne({ stripeSessionId });
  if (existing) {
    return res.status(200).json({
      success: true,
      message: "Payment already saved.",
    });
  }

  // user info token theke ashbe, body theke nibo na (security)
  const paymentDoc: Payment = {
    userEmail: req.user!.email,
    userName: req.user!.name,
    userRole: req.user!.role,
    planName,
    amount,
    currency: currency || "usd",
    transactionId,
    stripeSessionId,
    paymentStatus: "paid",
    paidAt: new Date(),
  };

  const result = await payments.insertOne(paymentDoc as any);

  res.status(201).json({
    success: true,
    message: "Payment history saved.",
    insertedId: result.insertedId,
  });
});

// Admin: shob payment history
router.get("/", verifyToken, verifyAdmin, async (_req: Request, res: Response) => {
  const result = await payments.find({}).sort({ paidAt: -1 }).toArray();

  const totalAmount = result.reduce((sum, p) => sum + (p.amount || 0), 0);

  res.json({
    success: true,
    count: result.length,
    totalAmount,
    payments: result,
  });
});

export default router;