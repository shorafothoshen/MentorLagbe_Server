import { Request, Response, Router } from "express";

import { payments, users } from "../../config/db.ts";
import { HttpError } from "../../middlewares/errorHandler.ts";
import { verifyToken } from "../../middlewares/verifyToken.ts";
import { verifyAdmin } from "../../middlewares/verifyRole.ts";
import type { Payment } from "../../types/databseCollectionsTypes.ts";

const router = Router();

// Payment save hole sathei user er plan "pro" kore dey.
// NOTE: caller er identity token theke ashe, kintu amount/session client theke ashe.
// Client er /api/payments/verify route Stripe session ta verify kore pathay.
async function upgradeUserToPro(email: string) {
  await users.updateOne({ email }, { $set: { plan: "pro" } });
}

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
    if (existing.userEmail !== req.user!.email) {
      throw new HttpError(409, "This payment belongs to another account.");
    }

    // Retry korleo plan pro e thakbe
    await upgradeUserToPro(req.user!.email);

    return res.status(200).json({
      success: true,
      message: "Payment already saved.",
      plan: "pro",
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
  await upgradeUserToPro(req.user!.email);

  res.status(201).json({
    success: true,
    message: "Payment history saved.",
    plan: "pro",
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