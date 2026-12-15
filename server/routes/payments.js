import express from "express";
import crypto from "crypto";
import Razorpay from "razorpay";

import requiresAuth from "../middlewares/auth.js";
import wrapAsync from "../middlewares/wrapAsync.js";
import { prisma } from "../lib/prisma.js";

const router = express.Router();

const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

// GET /api/payments/plans - List active pricing plans
router.get(
  "/plans",
  wrapAsync(async (req, res) => {
    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { priceInPaise: "asc" },
    });
    return res.json(plans);
  })
);

// GET /api/payments/subscription - Get current user's active subscription & webhook usage
router.get(
  "/subscription",
  requiresAuth,
  wrapAsync(async (req, res) => {
    const [subscription, webhookCount] = await Promise.all([
      prisma.userSubscription.findUnique({
        where: { userId: req.userId },
        include: { plan: true },
      }),
      prisma.webhookSubscription.count({
        where: { userId: req.userId },
      }),
    ]);

    return res.json({
      subscription,
      webhookCount,
    });
  })
);

// POST /api/payments/create-order - Create an idempotent Razorpay order for a selected plan
router.post(
  "/create-order",
  requiresAuth,
  wrapAsync(async (req, res) => {
    const { rateCardId, planId, idempotencyKey } = req.body;
    const targetPlanId = planId || rateCardId;

    if (!targetPlanId || !idempotencyKey) {
      return res.status(400).json({
        error: "Plan ID and idempotency key are required!",
      });
    }

    // Check if we have already created an order for this idempotency key
    const existingPayment = await prisma.payment.findUnique({
      where: { idempotencyKey },
    });

    if (existingPayment) {
      return res.json({
        orderId: existingPayment.razorpayOrderId,
        amount: existingPayment.amountInPaise,
        currency: existingPayment.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    }

    const plan = await prisma.plan.findUnique({
      where: { id: targetPlanId },
    });

    if (!plan || !plan.isActive || plan.priceInPaise <= 0) {
      return res.status(400).json({ error: "Invalid or unavailable plan." });
    }

    if (!razorpay) {
      return res.status(500).json({
        error: "Razorpay keys are not configured on the server.",
      });
    }

    let order;
    try {
      order = await razorpay.orders.create({
        amount: plan.priceInPaise,
        currency: "INR",
        receipt: idempotencyKey.slice(0, 40),
        notes: { app: "GovTapp", userId: req.userId, planId: plan.id },
      });
    } catch (rzpErr) {
      console.error("Razorpay order creation failed:", rzpErr);
      return res.status(502).json({
        error:
          rzpErr.error?.description ||
          "Payment gateway error. Please try again.",
      });
    }

    if (!order?.id) {
      return res
        .status(502)
        .json({ error: "Invalid response from payment gateway." });
    }

    await prisma.payment.create({
      data: {
        userId: req.userId,
        planId: plan.id,
        razorpayOrderId: order.id,
        amountInPaise: plan.priceInPaise,
        currency: order.currency,
        status: "CREATED",
        idempotencyKey,
      },
    });

    return res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  })
);

// GET /api/payments/status/:orderId - Poll order status after Razorpay checkout closes
router.get(
  "/status/:orderId",
  requiresAuth,
  wrapAsync(async (req, res) => {
    const payment = await prisma.payment.findFirst({
      where: {
        razorpayOrderId: req.params.orderId,
        userId: req.userId,
      },
      select: { status: true },
    });

    if (!payment) {
      return res.status(404).json({ error: "Order not found." });
    }

    return res.json({ status: payment.status });
  })
);

// POST /api/payments/webhook - Mounted in app.js with express.raw BEFORE express.json
export async function razorpayWebhookHandler(req, res) {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.headers["x-razorpay-event-id"];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !eventId || !secret) {
      return res
        .status(400)
        .json({ error: "Missing webhook headers or secret." });
    }

    const expectedSign = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSign, "utf8");
    const signatureBuf = Buffer.from(signature, "utf8");

    if (
      expectedBuf.length !== signatureBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, signatureBuf)
    ) {
      return res.status(400).json({ error: "Invalid webhook signature." });
    }

    const event = JSON.parse(req.body.toString("utf8"));

    if (event.event !== "payment.captured") {
      return res.status(200).json({ received: true });
    }

    const entity = event.payload?.payment?.entity;
    if (!entity?.order_id || !entity?.id) {
      return res.status(400).json({ error: "Invalid payment payload." });
    }

    // Atomic transaction: deduplicate event + capture payment + activate subscription
    await prisma.$transaction(async (tx) => {
      await tx.razorpayWebhookEvent.create({
        data: {
          eventId,
          eventType: event.event,
        },
      });

      const payment = await tx.payment.findUnique({
        where: { razorpayOrderId: entity.order_id },
        include: { plan: true },
      });

      // Ignore orders not belonging to GovTapp
      if (!payment) return;

      const now = new Date();
      const periodEnd = new Date(
        now.getTime() + payment.plan.billingCycleDays * 24 * 60 * 60 * 1000
      );

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "CAPTURED",
          razorpayPaymentId: entity.id,
        },
      });

      await tx.userSubscription.upsert({
        where: {
          userId: payment.userId,
        },
        update: {
          planId: payment.planId,
          status: "ACTIVE",
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
        create: {
          userId: payment.userId,
          planId: payment.planId,
          status: "ACTIVE",
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
      });
    });

    return res.status(200).json({ received: true });
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(200).json({ received: true, duplicate: true });
    }
    console.error("Razorpay webhook error:", err);
    return res.status(500).json({ error: "Webhook processing failed." });
  }
}

export default router;
