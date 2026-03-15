import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { donationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  try {
    const { amount, name, message, utrNumber } = req.body;
    const userId = (req.session as any).userId || null;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Valid amount required" });
    }

    if (!utrNumber || utrNumber.trim().length < 8) {
      return res.status(400).json({ message: "Valid UTR/transaction reference number required" });
    }

    const [donation] = await db.insert(donationsTable).values({
      userId,
      amount: parseFloat(amount),
      name: name || null,
      message: message || null,
      utrNumber: utrNumber.trim(),
    }).returning();

    return res.status(201).json({
      ...donation,
      createdAt: donation.createdAt.toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) return res.json([]);
    const donations = await db.select().from(donationsTable).where(eq(donationsTable.userId, userId));
    return res.json(donations.map(d => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
    })));
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
