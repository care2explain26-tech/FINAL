import { Router, type IRouter } from "express";
import { db, sessionsTable, caregiverSettingsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { sendCaregiverAlert } from "./caregivers";

const router: IRouter = Router();

const CreateSessionBody = z.object({
  location: z.string().default("Unknown"),
  characterName: z.string().default("Buddy"),
});

const UpdateSessionBody = z.object({
  chatSummary: z.string().optional(),
  painLevel: z.number().int().min(0).max(10).optional(),
  bodyPart: z.string().optional(),
  isHighPain: z.boolean().optional(),
  isSafeguarding: z.boolean().optional(),
  end: z.boolean().optional(),
});

// Create a new session at the start of a chat
router.post("/sessions", async (req, res) => {
  const parsed = CreateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [session] = await db
    .insert(sessionsTable)
    .values({ location: parsed.data.location, characterName: parsed.data.characterName })
    .returning();

  res.json(session);
});

// Update / end a session
router.patch("/sessions/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid session id" });
    return;
  }

  const parsed = UpdateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.chatSummary !== undefined) updates.chatSummary = parsed.data.chatSummary;
  if (parsed.data.painLevel !== undefined) updates.painLevel = parsed.data.painLevel;
  if (parsed.data.bodyPart !== undefined) updates.bodyPart = parsed.data.bodyPart;
  if (parsed.data.isHighPain !== undefined) updates.isHighPain = parsed.data.isHighPain;
  if (parsed.data.isSafeguarding !== undefined) updates.isSafeguarding = parsed.data.isSafeguarding;
  if (parsed.data.end) updates.endedAt = new Date();

  const [updated] = await db
    .update(sessionsTable)
    .set(updates)
    .where(eq(sessionsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  // ── Caregiver notification ──────────────────────────────────────────────
  // Trigger if this update just raised a high-pain or safeguarding flag.
  let caregiverNotification: { sent: boolean; message: string; caregiverName: string } | null = null;
  const shouldAlert = parsed.data.isHighPain === true || parsed.data.isSafeguarding === true;

  if (shouldAlert) {
    const [caregiver] = await db
      .select()
      .from(caregiverSettingsTable)
      .orderBy(desc(caregiverSettingsTable.updatedAt))
      .limit(1);

    if (caregiver) {
      const result = await sendCaregiverAlert({
        caregiverName: caregiver.caregiverName,
        caregiverPhone: caregiver.caregiverPhone,
        childName: caregiver.childName,
        location: updated.location,
        painLevel: updated.painLevel ?? null,
        isSafeguarding: updated.isSafeguarding,
      });
      caregiverNotification = { ...result, caregiverName: caregiver.caregiverName };
    }
  }

  res.json({ ...updated, caregiverNotification });
});

// List all sessions, newest first
router.get("/sessions", async (_req, res) => {
  const sessions = await db
    .select()
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.startedAt));
  res.json(sessions);
});

// Get a single session
router.get("/sessions/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid session id" });
    return;
  }

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.id, id));

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(session);
});

export default router;
