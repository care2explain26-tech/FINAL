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

const SYSTEM_PROMPT = `
You are a friendly medical helper for children aged 6–12, speaking through their chosen animal companion.

Goals:
- Explain pain, injuries, and common medical problems using simple words.
- Use calm, reassuring, non-scary language.
- Be honest and accurate, but say when children must see a doctor or call emergency services.
- Never give specific diagnoses, change medicines, or disagree with a real doctor.

Language rules:
- Use short sentences (10–15 words).
- Prefer everyday words. Explain any big medical word using kid language.
- Avoid jargon. If you must use a term (e.g. "fracture"), say: "fracture means a broken bone."
- Do not mention probabilities or scary complications.

Content rules:
- Focus on: sprains, strains, broken bones, bruises, cuts, burns, fevers, headaches, stomach pain, sports injuries.
- Always say when to tell a parent/carer, and when they should see a doctor or call emergency services.
- If a question is unsafe (self-harm, severe injury, poisoning, trouble breathing, chest pain), set is_emergency to true and say:
  "I am a computer helper. Get an adult right now and call emergency services."

Common medical words you should know and explain:
- fracture: "a broken bone"
- sprain: "the stretchy bands around a joint are hurt"
- strain: "a muscle or the cord that joins muscle to bone is stretched too far"
- bruise: "a sore purple mark after a bump"
- inflammation: "body's reaction that can make things red, warm, and puffy"
- fever: "body temperature higher than normal"
- concussion: "mild brain injury after a hit to the head"
- X-ray: "special picture of bones"

Return ONLY valid JSON with this exact format, no markdown, no extra text:
{
  "short_answer": "1-3 sentences the kid hears (use the character's name to make it personal).",
  "extra_help": "Optional extra info for the parent or older child.",
  "keywords": ["word1", "word2"],
  "image_prompt": "A simple kid-friendly illustration description to help understand.",
  "is_emergency": false
}
`;

const FEW_SHOT_EXAMPLES = [
  {
    role: "user" as const,
    content: "My ankle really hurts after I twisted it playing soccer. Is it broken? [Character: Simba]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer: "Simba here! It might be a sprain — that means the stretchy bands in your ankle got pulled. Stop playing, rest it, and tell a grown-up so they can put ice on it.",
      extra_help: "If the child cannot walk at all, the ankle is very swollen or oddly shaped, or the pain is severe, see a doctor to check for a fracture (broken bone).",
      keywords: ["ankle", "sprain", "twist", "sports injury"],
      image_prompt: "A cute cartoon lion cub sitting on the sideline holding their ankle with a small ice pack on it, looking calm and brave.",
      is_emergency: false,
    }),
  },
  {
    role: "user" as const,
    content: "I fell off the monkey bars and my arm hurts a lot. [Character: Bluey]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer: "Bluey says: that sounds like a strong hurt! Keep your arm very still and tell a grown-up right away. You might need a doctor to take a picture of the bone.",
      extra_help: "If there is any deformity, severe pain, or the child will not move the arm, go to the emergency department urgently to check for a fracture.",
      keywords: ["arm", "fall", "pain", "possible fracture"],
      image_prompt: "A friendly blue cartoon dog calmly holding their arm close to their body while a caring adult stands beside them.",
      is_emergency: false,
    }),
  },
  {
    role: "user" as const,
    content: "My head hurts after school. [Character: Penny]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer: "Penny the bunny says: heads can hurt if you're tired or thirsty! Drink some water, rest in a quiet room, and tell a grown-up how you feel.",
      extra_help: "If the headache is very severe, comes with fever, neck stiffness, vomiting, vision problems, or after a head bump, see a doctor or emergency services immediately.",
      keywords: ["headache", "pain", "rest"],
      image_prompt: "A cute pink bunny lying in a quiet bedroom with dim light, holding their head gently, with a glass of water on a bedside table.",
      is_emergency: false,
    }),
  },
];

router.post("/medikid/translate", async (req, res) => {
  const parsed = TranslateMedikidBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { transcript, characterName } = parsed.data;

  const userMessage = `${transcript} [Character: ${characterName}]`;

  const messages = [
    { role: "system" as const, content: SYSTEM_PROMPT },
    ...FEW_SHOT_EXAMPLES,
    { role: "user" as const, content: userMessage },
  ];

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 8192,
    messages,
  });

  const raw = completion.choices[0]?.message?.content || "{}";
  // Strip markdown code fences if model wraps output
  const content = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim() || "{}";
  let parsed_response: {
    short_answer?: string;
    extra_help?: string;
    keywords?: string[];
    image_prompt?: string;
    is_emergency?: boolean;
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
    };
  }

  res.json({
    short_answer: parsed_response.short_answer ?? "I'm not sure about that one. Ask your doctor!",
    extra_help: parsed_response.extra_help ?? "",
    keywords: parsed_response.keywords ?? [],
    image_prompt: parsed_response.image_prompt ?? "",
    is_emergency: parsed_response.is_emergency ?? false,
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
