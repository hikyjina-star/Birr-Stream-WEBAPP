import { Router } from "express";
import { db } from "@workspace/db";
import { depositsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { SubmitDepositBody } from "@workspace/api-zod";
import { supabase, supabaseBucket } from "../lib/supabase";
import crypto from "crypto";
import { logger } from "../lib/logger";

const router = Router();

function parseBase64DataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return {
      mimeType: "image/png",
      extension: "png",
      buffer: Buffer.from(dataUrl, "base64"),
    };
  }
  const mimeType = match[1];
  const base64Data = match[2];
  let extension = "png";
  if (mimeType.includes("jpeg") || mimeType.includes("jpg")) {
    extension = "jpg";
  } else if (mimeType.includes("gif")) {
    extension = "gif";
  } else if (mimeType.includes("webp")) {
    extension = "webp";
  } else if (mimeType.includes("svg")) {
    extension = "svg";
  }
  return {
    mimeType,
    extension,
    buffer: Buffer.from(base64Data, "base64"),
  };
}

router.post("/deposits", requireAuth, async (req, res) => {
  const parsed = SubmitDepositBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = (req as any).user;
  const { amount, senderName, receiptBase64 } = parsed.data;

  if (amount < 500 || amount > 50000) {
    res.status(400).json({ error: "Amount must be between 500 and 50,000 ETB" });
    return;
  }

  let receiptUrl: string | null = null;
  if (receiptBase64) {
    try {
      const { mimeType, extension, buffer } = parseBase64DataUrl(receiptBase64);
      const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

      const { data, error } = await supabase.storage
        .from(supabaseBucket)
        .upload(fileName, buffer, {
          contentType: mimeType,
          upsert: true,
        });

      if (error) {
        throw error;
      }

      receiptUrl = data.path;
    } catch (err) {
      logger.error({ err }, "Failed to upload receipt to Supabase");
      res.status(500).json({ error: "Failed to upload receipt" });
      return;
    }
  }

  const [deposit] = await db.insert(depositsTable).values({
    userId: user.id,
    amount: String(amount),
    senderName,
    receiptUrl,
    status: "pending",
  }).returning();

  res.status(201).json({
    id: deposit.id,
    amount: parseFloat(deposit.amount),
    senderName: deposit.senderName,
    receiptUrl: deposit.receiptUrl,
    status: deposit.status,
    createdAt: deposit.createdAt.toISOString(),
  });
});

router.get("/deposits/history", requireAuth, async (req, res) => {
  const user = (req as any).user;
  const deposits = await db.select().from(depositsTable)
    .where(eq(depositsTable.userId, user.id))
    .orderBy(desc(depositsTable.createdAt));

  res.json(deposits.map(d => ({
    id: d.id,
    amount: parseFloat(d.amount),
    senderName: d.senderName,
    receiptUrl: d.receiptUrl,
    status: d.status,
    createdAt: d.createdAt.toISOString(),
  })));
});

export default router;
