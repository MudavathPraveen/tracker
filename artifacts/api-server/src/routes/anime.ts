import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { trackedAnimeTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any).userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

router.get("/tracking", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const list = await db.select().from(trackedAnimeTable).where(eq(trackedAnimeTable.userId, userId));
    return res.json(list.map(a => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })));
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/tracking", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const { malId, title, imageUrl, totalEpisodes, episodeDurationMin, status } = req.body;

    if (!malId || !title) {
      return res.status(400).json({ message: "malId and title required" });
    }

    const existing = await db.select().from(trackedAnimeTable)
      .where(and(eq(trackedAnimeTable.userId, userId), eq(trackedAnimeTable.malId, malId)))
      .limit(1);

    if (existing.length > 0) {
      return res.status(400).json({ message: "Already tracking this anime" });
    }

    const [anime] = await db.insert(trackedAnimeTable).values({
      userId,
      malId,
      title,
      imageUrl: imageUrl || null,
      totalEpisodes: totalEpisodes || null,
      episodeDurationMin: episodeDurationMin || 24,
      status: status || "watching",
    }).returning();

    return res.status(201).json({
      ...anime,
      createdAt: anime.createdAt.toISOString(),
      updatedAt: anime.updatedAt.toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.put("/tracking/:id", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const id = parseInt(req.params.id);
    const { currentEpisode, currentSeason, status, episodeDurationMin } = req.body;

    const updates: any = { updatedAt: new Date() };
    if (currentEpisode !== undefined) updates.currentEpisode = currentEpisode;
    if (currentSeason !== undefined) updates.currentSeason = currentSeason;
    if (status !== undefined) updates.status = status;
    if (episodeDurationMin !== undefined) updates.episodeDurationMin = episodeDurationMin;

    const [anime] = await db.update(trackedAnimeTable)
      .set(updates)
      .where(and(eq(trackedAnimeTable.id, id), eq(trackedAnimeTable.userId, userId)))
      .returning();

    if (!anime) {
      return res.status(404).json({ message: "Not found" });
    }

    return res.json({
      ...anime,
      createdAt: anime.createdAt.toISOString(),
      updatedAt: anime.updatedAt.toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/tracking/:id", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const id = parseInt(req.params.id);

    await db.delete(trackedAnimeTable)
      .where(and(eq(trackedAnimeTable.id, id), eq(trackedAnimeTable.userId, userId)));

    return res.json({ message: "Deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
