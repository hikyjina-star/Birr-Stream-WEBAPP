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
    throw new Error("Invalid base64 data format. Must be a valid Data URL.");
  }
  const mimeType = match[1];
  const base64Data = match[2];

  // Validate MIME type strictly
  const allowedMimeTypes = ["image/png", "image/jpeg", "image/webp"];
  if (!allowedMimeTypes.includes(mimeType)) {
    throw new Error("Invalid file format. Only PNG, JPEG, and WebP images are allowed.");
  }

  let extension = "png";
  if (mimeType === "image/jpeg") {
    extension = "jpg";
  } else if (mimeType === "image/webp") {
    extension = "webp";
  }

  const buffer = Buffer.from(base64Data, "base64");

  // Validate size (5MB limit)
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error("File is too large. Maximum size allowed is 5MB.");
  }

  return {
    mimeType,
    extension,
    buffer,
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
    } catch (err: any) {
      if (err.message && (err.message.includes("format") || err.message.includes("large") || err.message.includes("base64"))) {
        res.status(400).json({ error: err.message });
        return;
      }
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
