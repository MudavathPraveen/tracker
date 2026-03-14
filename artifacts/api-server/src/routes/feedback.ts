import { Router, type IRouter } from "express";
import { db, feedbackTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  try {
    const { name, email, message, rating } = req.body;
    if (!message) return res.status(400).json({ message: "Message required" });
    const userId = (req.session as any).userId || null;
    const [fb] = await db.insert(feedbackTable).values({
      userId,
      name: name || null,
      email: email || null,
      message,
      rating: rating ? parseInt(rating) : null,
    }).returning();
    return res.status(201).json({ ...fb, createdAt: fb.createdAt.toISOString() });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
