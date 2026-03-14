import { Router, type IRouter } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/upi", async (_req, res) => {
  try {
    const [setting] = await db.select().from(settingsTable).where(eq(settingsTable.key, "upi_id")).limit(1);
    return res.json({ upiId: setting?.value || "" });
  } catch {
    return res.json({ upiId: "" });
  }
});

export default router;
