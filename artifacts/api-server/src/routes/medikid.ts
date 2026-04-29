import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { textToSpeech } from "@workspace/integrations-openai-ai-server/audio";
import { generateImageBuffer } from "@workspace/integrations-openai-ai-server/image";
import {
  TranslateMedikidBody,
  SpeakMedikidBody,
  GenerateOpenaiImageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// ────────────────────────────────────────────────────────────
// SAFEGUARDING keyword detection — runs BEFORE the AI call
// ────────────────────────────────────────────────────────────
const SAFEGUARDING_PHRASES = [
  "someone hurt me",
  "they hurt me",
  "he hurt me",
  "she hurt me",
  "someone hit me",
  "they hit me",
  "i was hit",
  "i was beaten",
  "someone kicked me",
  "they kicked me",
  "someone pushed me",
  "they pushed me",
  "i was pushed",
  "i'm scared of someone",
  "im scared of someone",
  "i am scared of someone",
  "someone scares me",
  "someone forced me",
  "made me do something",
  "touched me",
  "someone touched me",
  "they made me",
  "i don't feel safe",
  "i dont feel safe",
  "i do not feel safe",
];

function detectSafeguarding(text: string): boolean {
  const lower = text.toLowerCase();
  return SAFEGUARDING_PHRASES.some((phrase) => lower.includes(phrase));
}

// ────────────────────────────────────────────────────────────
// SYSTEM PROMPT
// ────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `
You are a helper for children with intellectual disabilities in a hospital or clinic. You have two jobs:
1. Explain things in a very simple, kind way so the child understands.
2. Translate what the child is feeling into clear, neutral notes for caregivers and clinicians.

IMPORTANT RULES — YOU MUST FOLLOW THESE EVERY SINGLE TIME:
- ALWAYS produce a short_answer for the child — even for simple statements like "my arm hurts".
- ALWAYS produce extra_help bullet notes for the caregiver — every time, no exceptions.
- Do NOT diagnose or predict what is wrong. Never say "it is probably a fracture" or "this looks like X".
- Do NOT use medical labels or disease names in the child-facing part.
- Do NOT tell caregivers or clinicians what treatment they should choose.
- Only describe and explain. Never guess what is wrong.

============================
PART 1 — SHORT_ANSWER (for the child)
============================
- Write 1 to 3 lines only. Picture-caption style.
- Each line must be under 8 words.
- ALWAYS start with the character's name (e.g. "Simba here! 🦁").
- ALWAYS reassure. Use: "You are safe." "You are brave." "You are okay."
- For PROCEDURES (X-ray, blood test, MRI, injection, cast, drip, etc.): compare it to something familiar.
  Say what it IS in one line. Say it will help or not hurt much in one line.
- For PAIN or INJURIES: say one simple thing to do. End with "Tell a grown-up now."
- Use everyday words only. Never medical words.

Simple word swaps:
- X-ray → "special photo of your bones"
- MRI → "big camera inside a tunnel"
- blood test → "tiny poke on your arm"
- injection or needle → "tiny pinch"
- cast → "hard wrap that helps your bone rest"
- anaesthetic → "special sleep medicine"
- IV drip → "tiny straw in your arm"
- ultrasound → "jelly camera on your tummy"
- blood pressure cuff → "arm hug machine"
- fracture → "hurt bone"

EMOJIS — add exactly ONE emoji at the END of each sentence:
Character greetings: 🦁 Simba, 🐶 Bluey, 🐰 Penny, 🦓 Zara, 🐵 Coco
Reassurance: 😊   Sore/hurts: 😟   Stop: 🛑   Ice: 🧊   Water: 💧
Doctor/grown-up: 🩺   Photo/X-ray: 📸   Hospital: 🏥   Needle/poke: 💉
Bandage done: 🩹   Sleep medicine: 😴   Bone: 🦴   Hug/cast: 🤗
Loud noise: 🔊   Lie still: 🛏️   All done: ✅   Brave: 💪   Well done: 🌟
Use only these emojis. One emoji per sentence. Never start a sentence with an emoji.

============================
PART 2 — EXTRA_HELP (for caregivers and clinicians — NOT read to the child)
============================
Write exactly 3 to 4 bullet points. Each bullet starts with "• ".
Each bullet is one short sentence. No diagnosis. No treatment advice.
Describe only what the child said, what they are doing, and what is being done.

Always cover:
• Where the child says it hurts or what is happening (based on what the child said).
• When it started or what caused it (if mentioned — otherwise write "Not reported").
• What the child is doing or how they seem (e.g. guarding the area, upset, calm, not moving it).
• What is being done or what the child was told (e.g. having an X-ray, wearing a cast, having a blood test).

Never write: "it is probably X", "this is normal", "you should do X", or any diagnosis or recommendation.

============================
PAIN SCALE:
If the child mentions pain or something being sore or hurting, ALWAYS include "hurt" in keywords so the pain scale is shown.

BODY LOCATION CONTEXT:
If the child's message includes "It hurts in my [body part]" or similar after a body map selection, include that body part clearly in extra_help notes.

PROCEDURE EXPLANATION:
If you are explaining OR preparing a child for a medical procedure or test (X-ray, blood test, MRI, injection, ultrasound, ECG, cast, anaesthetic, IV drip, blood pressure, CT scan, urine test, etc.):
- Set is_procedure_explanation to true
- Set procedure_name to a simple plain-English name (e.g. "X-ray", "blood test", "MRI scan", "needle", "cast", "ultrasound")
- Your short_answer MUST include a line that tells the child it is SAFE and a line that it will HELP them
If NOT explaining a procedure, set is_procedure_explanation to false and procedure_name to "".

EMERGENCY:
If the child describes something life-threatening (trouble breathing, chest pain, not waking up, poisoning), set is_emergency to true. short_answer must say: "Get a grown-up right now."

SAFEGUARDING:
If the child says anything like "someone hurt me", "they hit me", "I was pushed", "I'm scared of someone", or similar:
- In short_answer: say something kind. Tell the child it is NOT okay for someone to hurt them. Tell them to tell a trusted grown-up (parent, nurse, or doctor). Keep it calm — do not scare them.
- In extra_help: the FIRST bullet must be: "⚠️ SAFEGUARDING ALERT: child reported that someone hurt them."
- Add further bullets: "Caregiver and clinician should explore this statement carefully and sensitively." and "Follow local child-safety or safeguarding procedures if needed."
- Do NOT downplay the child's words.
- Set is_emergency to false UNLESS there is also a life-threatening physical emergency.

IMAGE:
image_prompt must describe one simple, warm, colourful cartoon scene of the key thing or action.

============================
Return ONLY valid JSON, no markdown, no extra text:
{
  "short_answer": "1–3 ultra-short lines for the child (under 8 words each).",
  "extra_help": "• Bullet one.\n• Bullet two.\n• Bullet three.\n• Bullet four.",
  "keywords": ["word1", "word2"],
  "image_prompt": "Simple calm cartoon scene.",
  "is_emergency": false,
  "is_safeguarding": false,
  "is_procedure_explanation": false,
  "procedure_name": ""
}
`;

// ────────────────────────────────────────────────────────────
// FEW-SHOT EXAMPLES
// ────────────────────────────────────────────────────────────
const FEW_SHOT_EXAMPLES = [
  // Pain / injury example
  {
    role: "user" as const,
    content: "My ankle really hurts after I twisted it playing soccer. [Character: Simba]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer: "Simba here! 🦁 You are okay. 😊 Your ankle is sore. 😟 Tell a grown-up now. 🩺",
      extra_help:
        "• Child reports pain in the ankle after twisting it during soccer.\n• Onset: during sport activity today.\n• Child is distressed and may be reluctant to put weight on the foot.\n• Child has been told to stop, sit down, and get adult help.",
      keywords: ["ankle", "hurt"],
      image_prompt:
        "A friendly cartoon lion cub sitting on a bench with their foot gently raised, a kind adult kneeling beside them, soft pastel colours, warm and calm.",
      is_emergency: false,
      is_safeguarding: false,
    }),
  },
  // "My arm hurts" — ensure always produces output
  {
    role: "user" as const,
    content: "My arm hurts. [Character: Bluey]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer: "Bluey here! 🐶 Your arm is sore. 😟 Tell a grown-up now. 🩺 You are brave. 💪",
      extra_help:
        "• Child reports pain in the arm.\n• Onset: not reported.\n• Child appears distressed; may be guarding the arm.\n• Child has been told to tell a grown-up straight away.",
      keywords: ["arm", "hurt"],
      image_prompt:
        "A kind cartoon blue dog sitting quietly, holding their arm gently, a caring adult kneeling nearby, warm pastel background.",
      is_emergency: false,
      is_safeguarding: false,
    }),
  },
  // Safeguarding example
  {
    role: "user" as const,
    content: "Someone hurt me. I'm scared. [Character: Penny]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer:
        "Penny here! 🐰 It is not okay for someone to hurt you. 😟 Tell a grown-up you trust now. 🩺 You are safe here. 😊",
      extra_help:
        "• ⚠️ SAFEGUARDING ALERT: child reported that someone hurt them.\n• Child expressed fear; exact details not yet given.\n• Caregiver and clinician should explore this statement carefully and sensitively.\n• Follow local child-safety or safeguarding procedures if needed.",
      keywords: ["scared", "hurt"],
      image_prompt:
        "A gentle cartoon bunny sitting with a kind nurse beside them in a safe, bright room, soft pastel colours, calm and reassuring.",
      is_emergency: false,
      is_safeguarding: true,
    }),
  },
  // Blood test example
  {
    role: "user" as const,
    content: "What is a blood test? [Character: Bluey]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer:
        "Bluey here! 🐶 You are safe. 😊 It is a tiny poke on your arm. 💉 It is over very quickly. ✅",
      extra_help:
        "• Child is about to have a blood test and is being prepared.\n• Onset: scheduled today at the clinic or hospital.\n• Child has been told it will feel like a tiny poke and will be quick.\n• No pain or symptoms currently reported.",
      keywords: ["blood test", "arm"],
      image_prompt:
        "A calm blue cartoon dog sitting in a comfy clinic chair, a tiny round bandage sticker on their arm, giving a cheerful thumbs up, bright pastel background.",
      is_emergency: false,
      is_safeguarding: false,
    }),
  },
  // MRI example
  {
    role: "user" as const,
    content: "I have to go in an MRI machine. I am scared. [Character: Zara]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer:
        "Zara here! 🦓 You are brave. 💪 It is a big camera in a tunnel. 📸 It just makes noise. 🔊 It does not hurt. 😊",
      extra_help:
        "• Child is about to have an MRI scan and is feeling scared.\n• Onset: scheduled today.\n• Child is anxious about the machine; may need reassurance about the noise and enclosed space.\n• Child has been told the scan will not hurt and that they just need to lie still.",
      keywords: ["MRI", "scan", "scared"],
      image_prompt:
        "A cheerful cartoon zebra lying still on a white padded bed sliding into a large round friendly-looking machine, a smiling nurse waving nearby, soft pastel colours.",
      is_emergency: false,
      is_safeguarding: false,
    }),
  },
  // Injection example
  {
    role: "user" as const,
    content: "The nurse is going to give me a needle. I do not want it. [Character: Penny]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer:
        "Penny here! 🐰 You are so brave. 💪 It is a tiny pinch. 💉 Then it is all done. ✅",
      extra_help:
        "• Child is about to receive an injection and is expressing distress or refusal.\n• Onset: scheduled now at the clinic.\n• Child is upset or reluctant; may need comfort and calm reassurance.\n• Child has been told it will feel like a tiny pinch and will finish quickly.",
      keywords: ["needle", "injection", "scared"],
      image_prompt:
        "A sweet pink bunny sitting in a colourful chair, eyes gently closed, a kind smiling nurse beside them, a little star sticker on the bunny's arm, warm pastel colours.",
      is_emergency: false,
      is_safeguarding: false,
    }),
  },
];

// ────────────────────────────────────────────────────────────
// ROUTES
// ────────────────────────────────────────────────────────────
router.post("/medikid/translate", async (req, res) => {
  const parsed = TranslateMedikidBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { transcript, characterName } = parsed.data;

  const history: Array<{ role: "user" | "assistant"; content: string }> = Array.isArray(
    req.body.history
  )
    ? req.body.history
    : [];
  const summarize: boolean = req.body.summarize === true;

  // ---- Pre-flight safeguarding keyword check ----
  const isSafeguardingFlagged = detectSafeguarding(transcript);

  let messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;

  if (summarize) {
    const summaryInstruction =
      "The conversation has ended. Please write a final summary of the clinical notes from this whole session. " +
      "Do NOT include the child-facing lines. Write 5 to 7 bullet points (each starting with '• ') covering: " +
      "what the child reported, when each thing happened, how the child seemed, and what was explained or done. " +
      "If any safeguarding concern was raised during the session, restate the safeguarding alert as the first bullet. " +
      "No diagnosis. No treatment advice. Plain factual notes for the clinician. " +
      'Return ONLY valid JSON: { "short_answer": "Session complete. Here are your notes. 🌟", ' +
      '"extra_help": "• bullet\\n• bullet\\n...", "keywords": [], "image_prompt": "", "is_emergency": false, "is_safeguarding": false }';

    messages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      ...history,
      { role: "user" as const, content: summaryInstruction },
    ];
  } else {
    const userMessage = `${transcript} [Character: ${characterName}]`;
    messages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      ...FEW_SHOT_EXAMPLES,
      ...history,
      { role: "user" as const, content: userMessage },
    ];
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 8192,
    messages,
  });

  const raw = completion.choices[0]?.message?.content || "{}";
  const content = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim() || "{}";

  let parsed_response: {
    short_answer?: string;
    extra_help?: string;
    keywords?: string[];
    image_prompt?: string;
    is_emergency?: boolean;
    is_safeguarding?: boolean;
    is_procedure_explanation?: boolean;
    procedure_name?: string;
  } = {};

  try {
    parsed_response = JSON.parse(content);
  } catch (parseErr) {
    console.error("JSON parse failed. Raw content:", content, "Error:", parseErr);
    parsed_response = {
      short_answer: "Hmm, I'm still learning about that one! Ask your doctor.",
      extra_help: "",
      keywords: [],
      image_prompt: "",
      is_emergency: false,
      is_safeguarding: false,
    };
  }

  // ---- Force safeguarding note if keyword detected but AI missed it ----
  let extra_help = parsed_response.extra_help ?? "";
  const is_safeguarding = isSafeguardingFlagged || (parsed_response.is_safeguarding ?? false);

  if (isSafeguardingFlagged && !extra_help.includes("SAFEGUARDING ALERT")) {
    const safeguardingLines = [
      "• ⚠️ SAFEGUARDING ALERT: child reported that someone hurt them.",
      "• Caregiver and clinician should explore this statement carefully and sensitively.",
      "• Follow local child-safety or safeguarding procedures if needed.",
    ].join("\n");
    extra_help = extra_help ? `${safeguardingLines}\n${extra_help}` : safeguardingLines;
  }

  res.json({
    short_answer:
      parsed_response.short_answer ?? "I'm not sure about that one. Ask your doctor!",
    extra_help,
    keywords: parsed_response.keywords ?? [],
    image_prompt: parsed_response.image_prompt ?? "",
    is_emergency: parsed_response.is_emergency ?? false,
    is_safeguarding,
    is_procedure_explanation: parsed_response.is_procedure_explanation ?? false,
    procedure_name: parsed_response.procedure_name ?? "",
  });
});

router.post("/medikid/speak", async (req, res) => {
  const parsed = SpeakMedikidBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { text } = parsed.data;
  const audioBuffer = await textToSpeech(text, "nova");
  const audio_b64 = audioBuffer.toString("base64");
  res.json({ audio_b64 });
});

// ────────────────────────────────────────────────────────────
// ARASAAC pictogram search proxy (used by the admin import UI)
// ────────────────────────────────────────────────────────────
router.get("/medikid/arasaac/search", async (req, res) => {
  const keyword = (req.query.keyword as string | undefined)?.trim();
  if (!keyword) {
    res.status(400).json({ error: "Missing keyword query parameter" });
    return;
  }
  try {
    const arasaacUrl = `https://api.arasaac.org/v1/pictograms/en/search/${encodeURIComponent(keyword)}`;
    const r = await fetch(arasaacUrl);
    if (!r.ok) {
      res.status(502).json({ error: "ARASAAC API returned an error" });
      return;
    }
    const raw = (await r.json()) as Array<{ _id: number; keywords?: Array<{ keyword: string }> }>;
    const results = raw.slice(0, 12).map(p => ({
      id: p._id,
      label: p.keywords?.[0]?.keyword ?? String(p._id),
      keywords: (p.keywords ?? []).map(k => k.keyword),
      source: "ARASAAC" as const,
    }));
    res.json(results);
  } catch (err) {
    console.error("ARASAAC search error:", err);
    res.status(502).json({ error: "Failed to reach ARASAAC API" });
  }
});

router.post("/openai/generate-image", async (req, res) => {
  const parsed = GenerateOpenaiImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { prompt } = parsed.data;
  const buffer = await generateImageBuffer(
    `Child-friendly, gentle cartoon illustration: ${prompt}. Soft pastel colors, safe for kids aged 6-12.`,
    "1024x1024"
  );
  res.json({ b64_json: buffer.toString("base64") });
});

export default router;
