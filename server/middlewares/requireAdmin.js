import { prisma } from "../lib/prisma.js";

export async function requireAdmin(req, res, next) {
  try {
    const admin = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { role: true },
    });

    if (!admin || admin.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ error: "Forbidden: Super Admin access required." });
    }

    next();
  } catch (err) {
    next(err);
  }
}
