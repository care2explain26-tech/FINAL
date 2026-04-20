// ─────────────────────────────────────────────────────────────────
// Local ARASAAC Pictogram Library
//
// ARASAAC pictograms are © Gobierno de Aragón (CATEDU) and are
// licensed under CC BY-NC-SA 4.0.  Attribution must be preserved.
// See: https://arasaac.org/conditions/use
//
// Image CDN: https://static.arasaac.org/pictograms/{id}/{id}_500.png
// ─────────────────────────────────────────────────────────────────

export type PictogramCategory =
  | 'body-part'
  | 'procedure'
  | 'pain'
  | 'emotion'
  | 'people'
  | 'medical'
  | 'emergency';

export interface Pictogram {
  id: number;
  label: string;
  keywords: string[];
  category: PictogramCategory;
  source: 'ARASAAC';
}

// Build the CDN URL for a pictogram by ID
export function pictogramUrl(id: number): string {
  return `https://static.arasaac.org/pictograms/${id}/${id}_500.png`;
}

// ─── Built-in library (seeded from ARASAAC API lookups) ───────────
const BUILT_IN_LIBRARY: Pictogram[] = [
  // ── Body parts ──────────────────────────────────────────────────
  { id: 2669, label: 'Arm',     keywords: ['arm', 'elbow', 'wrist', 'forearm'],        category: 'body-part', source: 'ARASAAC' },
  { id: 2673, label: 'Head',    keywords: ['head', 'skull', 'forehead', 'headache'],   category: 'body-part', source: 'ARASAAC' },
  { id: 2786, label: 'Stomach', keywords: ['stomach', 'tummy', 'belly', 'abdomen', 'tummy ache', 'stomachache'], category: 'body-part', source: 'ARASAAC' },
  { id: 8666, label: 'Leg',     keywords: ['leg', 'shin', 'calf', 'thigh', 'lower leg'], category: 'body-part', source: 'ARASAAC' },
  { id: 2871, label: 'Ear',     keywords: ['ear', 'hearing', 'earache'],               category: 'body-part', source: 'ARASAAC' },
  { id: 3332, label: 'Throat',  keywords: ['throat', 'pharynx', 'neck', 'sore throat'], category: 'body-part', source: 'ARASAAC' },
  { id: 2853, label: 'Chest',   keywords: ['chest', 'breast', 'ribs', 'lung', 'heart', 'tummy (upper)', 'chest pain'], category: 'body-part', source: 'ARASAAC' },
  { id: 2748, label: 'Back',    keywords: ['back', 'spine', 'shoulder', 'backache', 'lower back'], category: 'body-part', source: 'ARASAAC' },
  { id: 2810, label: 'Knee',    keywords: ['knee', 'kneecap'],                         category: 'body-part', source: 'ARASAAC' },
  { id: 3405, label: 'Ankle',   keywords: ['ankle', 'twisted', 'sprain'],              category: 'body-part', source: 'ARASAAC' },
  { id: 25327, label: 'Foot',   keywords: ['foot', 'feet', 'toe', 'heel', 'sole'],    category: 'body-part', source: 'ARASAAC' },
  { id: 2887, label: 'Nose',    keywords: ['nose', 'nostril', 'nosebleed'],            category: 'body-part', source: 'ARASAAC' },
  { id: 6573, label: 'Eye',     keywords: ['eye', 'sight', 'vision', 'eyes'],         category: 'body-part', source: 'ARASAAC' },

  // ── Pain ────────────────────────────────────────────────────────
  { id: 30620, label: 'Hurts',  keywords: ['hurt', 'hurts', 'hurting', 'ache', 'aching', 'sore', 'painful', 'pain', 'ouch'], category: 'pain', source: 'ARASAAC' },
  { id: 2367,  label: 'Pain',   keywords: ['pain', 'sorrow', 'suffering', 'distress'], category: 'pain', source: 'ARASAAC' },
  { id: 5484,  label: 'Injury', keywords: ['injury', 'injured', 'wound', 'wounded', 'cut', 'bruise', 'bump', 'fall'], category: 'pain', source: 'ARASAAC' },

  // ── Medical procedures ──────────────────────────────────────────
  { id: 5601,  label: 'Injection', keywords: ['injection', 'inject', 'jab', 'needle', 'pinch', 'shot', 'vaccine', 'tiny pinch'], category: 'procedure', source: 'ARASAAC' },
  { id: 6198,  label: 'X-ray',    keywords: ['x-ray', 'xray', 'x ray', 'scan', 'bones photo', 'special photo', 'ct scan', 'mri', 'mri scan', 'camera tunnel'], category: 'procedure', source: 'ARASAAC' },
  { id: 2803,  label: 'Blood',    keywords: ['blood', 'blood test', 'blood draw', 'sample', 'urine test', 'drip', 'iv drip', 'tiny straw'], category: 'procedure', source: 'ARASAAC' },
  { id: 6243,  label: 'Bandage',  keywords: ['bandage', 'wrap', 'dressing', 'plaster', 'cast', 'hard wrap', 'sling'], category: 'procedure', source: 'ARASAAC' },
  { id: 2972,  label: 'Bone',     keywords: ['bone', 'fracture', 'broken bone', 'broken', 'skeleton', 'hurt bone'], category: 'procedure', source: 'ARASAAC' },
  { id: 8163,  label: 'Medicine', keywords: ['medicine', 'medication', 'pill', 'tablet', 'drug', 'treatment', 'cream'], category: 'medical', source: 'ARASAAC' },
  { id: 6479,  label: 'Sleep',    keywords: ['sleep', 'anaesthetic', 'anaesthesia', 'sleeping', 'unconscious', 'sleep medicine', 'special sleep'], category: 'procedure', source: 'ARASAAC' },
  { id: 34377, label: 'Breathe',  keywords: ['breathe', 'breathing', 'breath', 'oxygen', 'lung', 'inhaler', 'asthma'], category: 'procedure', source: 'ARASAAC' },

  // ── People ──────────────────────────────────────────────────────
  { id: 2467,  label: 'Doctor', keywords: ['doctor', 'physician', 'gp', 'paediatrician', 'clinician'], category: 'people', source: 'ARASAAC' },
  { id: 6050,  label: 'Nurse',  keywords: ['nurse', 'rgn', 'carer', 'helper', 'grown-up', 'adult'], category: 'people', source: 'ARASAAC' },

  // ── Places / equipment ──────────────────────────────────────────
  { id: 36210, label: 'Hospital',  keywords: ['hospital', 'clinic', 'ward', 'a&e', 'emergency room'], category: 'medical', source: 'ARASAAC' },
  { id: 6899,  label: 'Ambulance', keywords: ['ambulance', 'emergency vehicle', 'call 999', 'call 911'], category: 'emergency', source: 'ARASAAC' },

  // ── Emotions ────────────────────────────────────────────────────
  { id: 35535, label: 'Scared', keywords: ['scared', 'frightened', 'afraid', 'fear', 'worry', 'nervous', 'anxious'], category: 'emotion', source: 'ARASAAC' },
  { id: 35545, label: 'Sad',    keywords: ['sad', 'upset', 'unhappy', 'depressed', 'distressed'],                    category: 'emotion', source: 'ARASAAC' },
  { id: 35533, label: 'Happy',  keywords: ['happy', 'cheerful', 'smile', 'good', 'well', 'okay', 'fine', 'better'],  category: 'emotion', source: 'ARASAAC' },
  { id: 36163, label: 'Brave',  keywords: ['brave', 'strong', 'courage', 'courageous', 'well done'],                 category: 'emotion', source: 'ARASAAC' },
  { id: 7147,  label: 'Cry',    keywords: ['cry', 'weep', 'tears', 'crying'],                                        category: 'emotion', source: 'ARASAAC' },

  // ── Environment / comfort ───────────────────────────────────────
  { id: 32464, label: 'Water',   keywords: ['water', 'drink', 'thirsty', 'fluid', 'hydrate'],     category: 'medical', source: 'ARASAAC' },
  { id: 7128,  label: 'Ice',     keywords: ['ice', 'ice pack', 'cold pack', 'cold', 'cool', 'chill'], category: 'medical', source: 'ARASAAC' },
  { id: 8687,  label: 'Emergency', keywords: ['emergency', 'urgent', 'danger', 'get help', 'help', 'rescue'], category: 'emergency', source: 'ARASAAC' },
];

// ─── Category priority for matching tie-breaking ──────────────────
const CATEGORY_PRIORITY: Record<PictogramCategory, number> = {
  emergency:   6,
  procedure:   5,
  'body-part': 4,
  pain:        3,
  medical:     2,
  people:      1,
  emotion:     0,
};

// ─── Custom library (persisted in localStorage) ───────────────────
const STORAGE_KEY = 'c2e_custom_pictograms';

export function getCustomLibrary(): Pictogram[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Pictogram[]) : [];
  } catch {
    return [];
  }
}

export function getFullLibrary(): Pictogram[] {
  return [...BUILT_IN_LIBRARY, ...getCustomLibrary()];
}

export function addToLibrary(p: Pictogram): void {
  const custom = getCustomLibrary();
  if (!custom.some(c => c.id === p.id)) {
    custom.push(p);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
  }
}

export function removeFromLibrary(id: number): void {
  const custom = getCustomLibrary().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
}

export function getBuiltInLibrary(): Pictogram[] {
  return BUILT_IN_LIBRARY;
}

// ─── Keyword matching ─────────────────────────────────────────────
export function matchPictogram(keywords: string[]): Pictogram | null {
  if (!keywords || keywords.length === 0) return null;

  const library = getFullLibrary();
  const normalized = keywords.map(k => k.toLowerCase().trim()).filter(Boolean);

  let bestMatch: Pictogram | null = null;
  let bestScore = -1;

  for (const p of library) {
    let matchCount = 0;
    const pKeywords = p.keywords.map(pk => pk.toLowerCase());

    for (const kw of normalized) {
      // Exact match or substring match in either direction
      if (
        pKeywords.some(
          pk => pk === kw || pk.includes(kw) || kw.includes(pk)
        )
      ) {
        matchCount++;
      }
    }

    if (matchCount === 0) continue;

    const score = matchCount * 10 + CATEGORY_PRIORITY[p.category];
    if (score > bestScore) {
      bestScore = score;
      bestMatch = p;
    }
  }

  return bestMatch;
}

// Convenience: return just the URL string, or null
export function matchPictogramUrl(keywords: string[]): string | null {
  const p = matchPictogram(keywords);
  return p ? pictogramUrl(p.id) : null;
}
