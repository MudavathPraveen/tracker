import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, trackedAnimeTable, donationsTable, settingsTable, feedbackTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_USERNAME = "praveen";
const ADMIN_PASSWORD = "chin2.com";

function requireAdmin(req: any, res: any, next: any) {
  if (!(req.session as any).isAdmin) {
    return res.status(401).json({ message: "Admin access required" });
  }
  next();
}

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    (req.session as any).isAdmin = true;
    return res.json({ message: "Admin login successful", admin: true });
  }
  return res.status(401).json({ message: "Invalid admin credentials", admin: false });
});

router.post("/logout", (req, res) => {
  (req.session as any).isAdmin = false;
  res.json({ message: "Admin logged out" });
});

router.get("/users", requireAdmin, async (req, res) => {
  try {
    const users = await db.select().from(usersTable);
    const result = await Promise.all(users.map(async (user) => {
      const tracked = await db.select().from(trackedAnimeTable).where(eq(trackedAnimeTable.userId, user.id));
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        trackedCount: tracked.length,
      };
    }));
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/maintenance", async (_req, res) => {
  try {
    const [setting] = await db.select().from(settingsTable).where(eq(settingsTable.key, "maintenance_mode")).limit(1);
    if (!setting) return res.json({ enabled: false, message: "" });
    const parsed = JSON.parse(setting.value);
    return res.json({ enabled: parsed.enabled || false, message: parsed.message || "" });
  } catch {
    return res.json({ enabled: false, message: "" });
  }
});

router.put("/maintenance", requireAdmin, async (req, res) => {
  try {
    const { enabled, message } = req.body;
    const value = JSON.stringify({ enabled: !!enabled, message: message || "" });
    const existing = await db.select().from(settingsTable).where(eq(settingsTable.key, "maintenance_mode")).limit(1);
    if (existing.length > 0) {
      await db.update(settingsTable).set({ value }).where(eq(settingsTable.key, "maintenance_mode"));
    } else {
      await db.insert(settingsTable).values({ key: "maintenance_mode", value });
    }
    return res.json({ enabled: !!enabled, message: message || "" });
  } catch {
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/donations", requireAdmin, async (_req, res) => {
  try {
    const donations = await db.select().from(donationsTable);
    return res.json(donations.map(d => ({ ...d, createdAt: d.createdAt.toISOString() })));
  } catch {
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/upi", requireAdmin, async (_req, res) => {
  try {
    const [setting] = await db.select().from(settingsTable).where(eq(settingsTable.key, "upi_id")).limit(1);
    return res.json({ upiId: setting?.value || "" });
  } catch {
    return res.json({ upiId: "" });
  }
});

router.put("/upi", requireAdmin, async (req, res) => {
  try {
    const { upiId } = req.body;
    if (!upiId) return res.status(400).json({ message: "UPI ID required" });
    const existing = await db.select().from(settingsTable).where(eq(settingsTable.key, "upi_id")).limit(1);
    if (existing.length > 0) {
      await db.update(settingsTable).set({ value: upiId }).where(eq(settingsTable.key, "upi_id"));
    } else {
      await db.insert(settingsTable).values({ key: "upi_id", value: upiId });
    }
    return res.json({ upiId });
  } catch {
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/feedback", requireAdmin, async (_req, res) => {
  try {
    const feedback = await db.select().from(feedbackTable).orderBy(feedbackTable.createdAt);
    return res.json(feedback.map(f => ({ ...f, createdAt: f.createdAt.toISOString() })));
  } catch {
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
