import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, userPackagesTable, packagesTable, transactionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

/**
 * Credit today's daily yield for the requesting user's active package.
 * Called automatically when the dashboard loads.
 * Idempotent — safe to call multiple times per day (only credits once).
 */
router.post("/yields/credit-daily", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const today = new Date().toISOString().split("T")[0];

  try {
    const resultJson = await db.transaction(async (tx) => {
      // 1. Check if already credited today using `tx`
      const existing = await tx
        .select()
        .from(transactionsTable)
        .where(
          and(
            eq(transactionsTable.userId, user.id),
            eq(transactionsTable.type, "daily_yield"),
            eq(transactionsTable.date, today)
          )
        );

      if (existing.length > 0) {
        return { credited: false, reason: "Already credited today", yieldAmount: 0 };
      }

      // 2. Get active unexpired package using `tx`
      const [result] = await tx
        .select()
        .from(userPackagesTable)
        .innerJoin(packagesTable, eq(userPackagesTable.packageId, packagesTable.id))
        .where(and(eq(userPackagesTable.userId, user.id), eq(userPackagesTable.isActive, true)))
        .limit(1);

      if (!result) {
        return { credited: false, reason: "No active package", yieldAmount: 0 };
      }

      // 3. Check package hasn't expired
      const now = new Date();
      const expires = new Date(result.user_packages.expiresAt);
      if (now > expires) {
        // Mark expired using `tx`
        await tx
          .update(userPackagesTable)
          .set({ isActive: false })
          .where(eq(userPackagesTable.id, result.user_packages.id));

        return { credited: false, reason: "Package expired", yieldAmount: 0 };
      }

      // 4. Lock and select user's balance/stats for update to prevent concurrent updates
      const [currentUser] = await tx
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, user.id))
        .for("update");

      if (!currentUser) {
        return { credited: false, reason: "User not found", yieldAmount: 0 };
      }

      const dailyReturn = parseFloat(result.packages.dailyReturn);
      const currentBalance = parseFloat(currentUser.mainBalance);
      const newBalance = currentBalance + dailyReturn;
      const newTotalYield = parseFloat(currentUser.totalYield) + dailyReturn;

      // 5. Update user balance using `tx`
      await tx
        .update(usersTable)
        .set({
          mainBalance: String(newBalance),
          totalYield: String(newTotalYield),
        })
        .where(eq(usersTable.id, user.id));

      // 6. Insert transaction using `tx`, populating the text `date` column
      await tx.insert(transactionsTable).values({
        userId: user.id,
        type: "daily_yield",
        amount: String(dailyReturn),
        description: `Daily yield from ${result.packages.name}`,
        status: "completed",
        date: today,
      });

      return {
        credited: true,
        yieldAmount: dailyReturn,
        packageName: result.packages.name,
        newBalance,
      };
    });

    res.json(resultJson);
  } catch (error: any) {
    // Catch unique constraint violation (Postgres code 23505) gracefully
    if (error.code === "23505" || (error.message && error.message.includes("transactions_user_id_date_yield_idx"))) {
      res.json({ credited: false, reason: "Already credited today", yieldAmount: 0 });
      return;
    }
    console.error("Error crediting daily yield:", error);
    res.status(500).json({ error: "Failed to credit daily yield" });
  }
});

export default router;
