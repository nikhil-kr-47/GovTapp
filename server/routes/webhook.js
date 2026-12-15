//To register webhooks for individuals or organizations

import express from "express";
import requiresAuth from '../middlewares/auth.js';
import wrapAsync from "../middlewares/wrapAsync.js";
import {generateWebhookSecret} from '../lib/webhookSigner.js';
import {prisma} from '../lib/prisma.js';

const router=express.Router();

router.route("/")
.post(requiresAuth, wrapAsync(async (req, res, next) => {
    const { webhook, description, category } = req.body;

    if (!webhook || !description) {
        return res.status(400).json({ error: "Required fields are not provided correctly." });
    }

    // Plan Entitlement Guard: ensure user has an active subscription within maxWebhooks limit
    const [userSub, currentCount] = await Promise.all([
        prisma.userSubscription.findUnique({
            where: { userId: req.userId },
            include: { plan: true },
        }),
        prisma.webhookSubscription.count({
            where: { userId: req.userId },
        }),
    ]);

    const isExpired =
        userSub?.currentPeriodEnd && new Date(userSub.currentPeriodEnd).getTime() < Date.now();

    if (!userSub || userSub.status !== "ACTIVE" || isExpired) {
        return res.status(403).json({
            error: "An active subscription plan is required to register webhooks.",
            code: "SUBSCRIPTION_REQUIRED",
        });
    }

    if (currentCount >= userSub.plan.maxWebhooks) {
        return res.status(403).json({
            error: `Plan limit reached (${userSub.plan.maxWebhooks} webhooks). Upgrade your plan to add more.`,
            code: "PLAN_LIMIT_REACHED",
        });
    }

    const webhookSecret = generateWebhookSecret();

    const subscription = await prisma.webhookSubscription.create({
        data: {
            url: webhook,
            description,
            secretKey: webhookSecret,
            userId: req.userId,
            categoryId: category || null,
        }
    });

    return res.status(201).json({
        message: "Your webhook has been registered. Save your secretKey now—it won't be shown again. In case you want to register for another category, please register one more webhook.",
        subscription,
    });
}))
.get(requiresAuth, wrapAsync(async (req, res, next) => {
    const subscriptions = await prisma.webhookSubscription.findMany({
        where: {
            userId: req.userId
        },
        include: {
            category: true,
        },
        orderBy: { createdAt: "desc" }
    });

    const masked = subscriptions.map((sub) => ({
        ...sub,
        secretKey: sub.secretKey.length >= 12
            ? `${sub.secretKey.slice(0, 8)}••••••••${sub.secretKey.slice(-4)}`
            : "••••••••",
    }));

    return res.status(200).json(masked);
}));

router.route('/:id')
.delete(requiresAuth, wrapAsync(async (req, res, next) => {
    const id = req.params.id;
    const deleted = await prisma.webhookSubscription.deleteMany({
        where: {
            id,
            userId: req.userId,
        }
    });
    if (deleted.count === 0) {
        return res.status(404).json({ error: "Webhook not found." });
    }
    return res.json({ message: "Deleted successfully." });
}));

router.route("/:id/toggle")
.patch(requiresAuth, wrapAsync(async (req, res, next) => {
    const id = req.params.id;
    const subscription = await prisma.webhookSubscription.findFirst({
        where: {
            id,
            userId: req.userId,
        }
    });
    if (!subscription) {
        return res.status(404).json({ error: "Your subscription is not found." });
    }
    const updated = await prisma.webhookSubscription.update({
        where: {
            id: subscription.id
        },
        data: {
            isActive: !subscription.isActive
        }
    });
    return res.status(200).json({
        message: "Status changed successfully.",
        subscription: updated
    });
}));

export default router;
