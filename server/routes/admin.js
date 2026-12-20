import express from "express";
import requiresAuth from "../middlewares/auth.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";
import wrapAsync from "../middlewares/wrapAsync.js";
import { prisma } from "../lib/prisma.js";

const router = express.Router();

router.use(requiresAuth, requireAdmin);

// GET /api/admin/plans - List all plans (including inactive)
router.get(
  "/plans",
  wrapAsync(async (req, res) => {
    const plans = await prisma.plan.findMany({
      orderBy: { priceInPaise: "asc" },
    });
    return res.json(plans);
  })
);

// POST /api/admin/plans - Create a new RateCard plan + record audit log
router.post(
  "/plans",
  wrapAsync(async (req, res) => {
    const {
      name,
      displayName,
      priceInPaise,
      maxWebhooks,
      includeEmailAlerts = false,
      billingCycleDays = 30,
    } = req.body;

    if (
      !name ||
      !displayName ||
      priceInPaise === undefined ||
      maxWebhooks === undefined
    ) {
      return res.status(400).json({
        error: "name, displayName, priceInPaise, and maxWebhooks are required.",
      });
    }

    const plan = await prisma.$transaction(async (tx) => {
      const created = await tx.plan.create({
        data: {
          name: name.trim().toUpperCase(),
          displayName: displayName.trim(),
          priceInPaise: Number(priceInPaise),
          maxWebhooks: Number(maxWebhooks),
          includeEmailAlerts: Boolean(includeEmailAlerts),
          billingCycleDays: Number(billingCycleDays),
        },
      });

      await tx.auditAdminLog.create({
        data: {
          adminId: req.userId,
          action: "PLAN_CREATED",
          targetId: created.id,
          details: {
            name: created.name,
            priceInRupees: created.priceInPaise / 100,
            maxWebhooks: created.maxWebhooks,
            includeEmailAlerts: created.includeEmailAlerts,
          },
        },
      });

      return created;
    });

    return res.status(201).json({
      data: plan,
      message: "Plan created successfully.",
    });
  })
);

// PATCH /api/admin/plans/:id - Edit RateCard plan + record before/after audit log
router.patch(
  "/plans/:id",
  wrapAsync(async (req, res) => {
    const planId = req.params.id;
    const {
      name,
      displayName,
      priceInPaise,
      billingCycleDays,
      maxWebhooks,
      includeEmailAlerts,
      isActive,
    } = req.body;

    const existing = await prisma.plan.findUnique({
      where: { id: planId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Invalid plan ID." });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.plan.update({
        where: { id: planId },
        data: {
          ...(name !== undefined && { name: name.trim().toUpperCase() }),
          ...(displayName !== undefined && { displayName: displayName.trim() }),
          ...(priceInPaise !== undefined && { priceInPaise: Number(priceInPaise) }),
          ...(billingCycleDays !== undefined && { billingCycleDays: Number(billingCycleDays) }),
          ...(maxWebhooks !== undefined && { maxWebhooks: Number(maxWebhooks) }),
          ...(includeEmailAlerts !== undefined && { includeEmailAlerts: Boolean(includeEmailAlerts) }),
          ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        },
      });

      await tx.auditAdminLog.create({
        data: {
          adminId: req.userId,
          action: "PLAN_UPDATED",
          targetId: saved.id,
          details: {
            before: {
              priceInPaise: existing.priceInPaise,
              maxWebhooks: existing.maxWebhooks,
              includeEmailAlerts: existing.includeEmailAlerts,
              isActive: existing.isActive,
            },
            after: {
              priceInPaise: saved.priceInPaise,
              maxWebhooks: saved.maxWebhooks,
              includeEmailAlerts: saved.includeEmailAlerts,
              isActive: saved.isActive,
            },
          },
        },
      });

      return saved;
    });

    return res.json({
      data: updated,
      message: "Plan updated successfully.",
    });
  })
);

router.get("/overview",wrapAsync(async(req,res,next)=>{
    const noOfUsers=await prisma.user.count();
    const subscribersCount=await prisma.webhookSubscription.count();
    const totalRevenue=await prisma.payment.aggregate({_sum:{amountInPaise:true},where:{status:"CAPTURED"}});
    const activeTenders=await prisma.tender.count({where:{gt:{deadline:new Date()}}});
    const DLQcount=await prisma.outboxEvent.count({where:{status:"DEAD_LETTERED"}});
    const recentRevenue=await prisma.payment.findMany({
        where:{status:"CAPTURED"},
        count:10
    });
    return 
}))

export default router;
