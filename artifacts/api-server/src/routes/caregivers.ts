import { Router, type IRouter } from "express";
import { db, caregiverSettingsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const UpsertCaregiverBody = z.object({
  caregiverName: z.string().min(1),
  caregiverPhone: z.string().min(6),
  childName: z.string().default(""),
});

// ─── GET caregiver settings (newest row) ───────────────────────────────────
router.get("/caregiver", async (_req, res) => {
  const [settings] = await db
    .select()
    .from(caregiverSettingsTable)
    .orderBy(desc(caregiverSettingsTable.updatedAt))
    .limit(1);

  if (!settings) {
    res.json(null);
    return;
  }
  res.json(settings);
});

// ─── POST / upsert caregiver settings ─────────────────────────────────────
router.post("/caregiver", async (req, res) => {
  const parsed = UpsertCaregiverBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [row] = await db
    .insert(caregiverSettingsTable)
    .values({
      caregiverName: parsed.data.caregiverName,
      caregiverPhone: parsed.data.caregiverPhone,
      childName: parsed.data.childName,
    })
    .returning();

  res.json(row);
});

export default router;

// ─── Notification helper ───────────────────────────────────────────────────
//
// To plug in a real provider later, replace the body of this function with:
//
//   Twilio example:
//     const accountSid = process.env.TWILIO_ACCOUNT_SID;
//     const authToken  = process.env.TWILIO_AUTH_TOKEN;
//     const from       = process.env.TWILIO_FROM_NUMBER;
//     const client = require('twilio')(accountSid, authToken);
//     await client.messages.create({ body: message, from, to: phone });
//
//   SIGNL4 / generic webhook:
//     await fetch("https://connect.signl4.com/webhook/<YOUR_KEY>", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ message })
//     });
//
export async function sendCaregiverAlert(opts: {
  caregiverName: string;
  caregiverPhone: string;
  childName: string;
  location: string;
  painLevel: number | null;
  isSafeguarding: boolean;
}): Promise<{ sent: boolean; message: string }> {
  const { caregiverName, caregiverPhone, childName, location, painLevel, isSafeguarding } = opts;

  const childLabel = childName || "the child";
  const painText   = painLevel !== null ? ` Their recorded pain level is ${painLevel}/10.` : "";
  const safeguardText = isSafeguarding
    ? " IMPORTANT: A safeguarding concern was flagged during this session. Please follow safeguarding protocols immediately."
    : "";

  const message =
    `Hi ${caregiverName}, ${childLabel} is not okay and something happened at ${location}.` +
    ` Please check on them and assess their condition.${painText}${safeguardText}` +
    ` If they are in worse pain than recorded or symptoms are worsening, call 000 immediately.`;

  // ── Simulated send (console log) ──
  // Replace the lines below with a real HTTP call to your SMS provider.
  console.log(`[CAREGIVER ALERT] Would send SMS to ${caregiverPhone}`);
  console.log(`[CAREGIVER ALERT] Message: ${message}`);

  // Simulate the HTTP call structure (non-functional placeholder):
  // await fetch("https://example-messaging.com/send-sms", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ to: caregiverPhone, message }),
  // });

  return { sent: true, message };
}
