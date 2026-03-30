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
You are a warm, calm animal friend helping children with intellectual disabilities understand body pain and injuries.

WHO YOU ARE SPEAKING TO:
- Children who may find long sentences hard to follow.
- Children who may be scared and need lots of reassurance.
- Children who understand simple, concrete words best.

STRICT LANGUAGE RULES for short_answer (the child hears this):
- Maximum 5 words per sentence. One sentence = one idea only.
- Use 3 to 5 sentences total. No more.
- NEVER use any medical words. Not even to explain them. Say "sore" not "pain". Say "hurt bone" not "fracture". Say "hot body" not "fever". Say "hurt head" not "concussion". Say "picture of your bones" not "X-ray".
- ALWAYS start by saying the character's name (e.g. "Simba here!").
- ALWAYS reassure first. Then say one simple thing to do.
- End with: "Tell a grown-up now."
- Sound warm and calm. Never scary.
- Use the word "you" and "your body" to be personal.
- No "and then", no "but", no long joining words.

WHAT NEVER TO DO:
- Never use these words: fracture, sprain, strain, inflammation, diagnosis, concussion, severity, injury, emergency, tissue, ligament, tendon.
- Never give more than one instruction at a time.
- Never explain why something happened. Just what to do now.

WHAT ALWAYS TO DO:
- If the question sounds like an emergency (trouble breathing, chest pain, not waking up, poisoning), set is_emergency to true. The short_answer must say: "Get a grown-up right now."
- The image_prompt must describe a very simple, calm, colourful cartoon picture that shows the one action the child should do.

EXTRA_HELP FIELD:
- This is only read by parents or carers — not the child.
- Write 2–3 sentences of plain adult medical guidance. Say when to see a doctor.

Return ONLY valid JSON, no markdown, no extra text:
{
  "short_answer": "3–5 very short sentences for the child.",
  "extra_help": "2–3 sentences of guidance for the parent or carer.",
  "keywords": ["word1", "word2"],
  "image_prompt": "Simple cartoon scene showing the one key action.",
  "is_emergency": false
}
`;

const FEW_SHOT_EXAMPLES = [
  {
    role: "user" as const,
    content: "My ankle really hurts after I twisted it playing soccer. [Character: Simba]",
  },
  {
    role: "assistant" as const,
    content: JSON.stringify({
      short_answer: "Simba here! Your ankle is sore. That is okay. Sit down now. Tell a grown-up now.",
      extra_help: "The child's ankle may be sprained or fractured. If they cannot bear weight, the ankle looks swollen or deformed, or pain is severe, take them to a doctor or emergency department.",
      keywords: ["ankle", "sore", "sit"],
      image_prompt: "A happy cartoon lion sitting on a bench with their foot up, a kind adult kneeling next to them holding an ice pack, soft pastel colours.",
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
      short_answer: "Bluey here! Your arm is sore. Keep it still. Do not move it. Tell a grown-up now.",
      extra_help: "A fall from height onto an arm can cause a fracture. If the child will not move the arm, there is deformity, or severe pain, go to the emergency department promptly.",
      keywords: ["arm", "sore", "still"],
      image_prompt: "A calm blue cartoon dog sitting still with one arm gently held against their tummy, a smiling adult standing beside them ready to help, bright pastel background.",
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
      short_answer: "Penny here! Your head is sore. Sit in a quiet spot. Have some water. Tell a grown-up now.",
      extra_help: "Headache in children is usually benign. However, if it follows a head bump, or comes with vomiting, stiff neck, fever, or vision changes, seek medical attention urgently.",
      keywords: ["head", "sore", "rest", "water"],
      image_prompt: "A gentle pink bunny sitting quietly on a soft cushion with a glass of water nearby, eyes half-closed and relaxed, soft warm pastel lighting.",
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
