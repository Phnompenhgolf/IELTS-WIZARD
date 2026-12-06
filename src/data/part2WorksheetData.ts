export interface Part2StructureBlock {
  step: string;
  name: string;
  targetTime: string;
  objective: string;
  keywordsPrompt: string;
  transitionStarters: string[];
  sampleBullet: string;
}

export interface Part2TopicTemplate {
  id: string;
  topicType: string;
  icon: string;
  cueCardSample: string;
  bullets: string[];
  block1Notes: string;
  block2Notes: string;
  block3Notes: string;
  block4Notes: string;
  modelAnswerExcerpt: string;
}

export const PART2_STRUCTURE_BLOCKS: Part2StructureBlock[] = [
  {
    step: "Block 1",
    name: "Hook & Background Setup",
    targetTime: "0:00 – 0:30 (approx. 35 words)",
    objective: "Identify the subject immediately with a rich paraphrase. State when, where, and who was involved.",
    keywordsPrompt: "Who / What / Where / When / First impression",
    transitionStarters: [
      "I'd like to speak about ... which holds a special place in my routine.",
      "The first thing that immediately comes to mind is ...",
      "I first encountered this approximately [timeline] ago while I was ...",
      "If I were to pick one memorable instance, it would certainly be ..."
    ],
    sampleBullet: "Where and when you first encountered this"
  },
  {
    step: "Block 2",
    name: "Detailed Sensory & Technical Description",
    targetTime: "0:30 – 1:00 (approx. 40 words)",
    objective: "Describe how it functions, looks, or feels. Inject 3–4 descriptive adjectives, collocations, or technical aspects.",
    keywordsPrompt: "Appearance / Features / Routine usage / Environment",
    transitionStarters: [
      "In terms of its distinctive features, ...",
      "What immediately sets this apart is its ...",
      "Functionally speaking, it is equipped with ...",
      "To paint a clearer picture of what it looks like, ..."
    ],
    sampleBullet: "What key features make this essential"
  },
  {
    step: "Block 3",
    name: "The Story / Turning Point Event",
    targetTime: "1:00 – 1:30 (approx. 45 words)",
    objective: "Tell a short narrative or recount a memorable episode. This builds natural narrative flow and avoids dry listing.",
    keywordsPrompt: "Specific anecdote / Obstacle overcome / Memorable moment",
    transitionStarters: [
      "A particularly memorable occasion that exemplifies this was ...",
      "I distinctly recall a situation where ...",
      "What really tested its true value was when ...",
      "To illustrate this with a concrete episode, ..."
    ],
    sampleBullet: "How it alters your productivity or recreation"
  },
  {
    step: "Block 4",
    name: "Reflection, Impact & Future Speculation",
    targetTime: "1:30 – 2:00 (approx. 40 words)",
    objective: "Explain WHY this matters to you emotionally or philosophically, and speculate on its future significance.",
    keywordsPrompt: "Why it matters / Lessons learned / Future outlook",
    transitionStarters: [
      "Looking back now, I realize that ...",
      "The primary reason this continues to resonate with me is ...",
      "Were it not for this, I suspect my daily lifestyle would be ...",
      "Looking ahead, I anticipate that ..."
    ],
    sampleBullet: "And explain how your daily structure would change without it"
  }
];

export const PART2_SAMPLE_TEMPLATES: Part2TopicTemplate[] = [
  {
    id: "device",
    topicType: "An Object / Technology",
    icon: "💻",
    cueCardSample: "Describe an electronic device that is essential to your work or daily life.",
    bullets: [
      "What device it is and how often you use it",
      "What key features make it indispensable",
      "A specific time it proved exceptionally useful",
      "And explain how your life would change without it"
    ],
    block1Notes: "MacBook Air M2 • 2 yrs ago • daily companion • academic research",
    block2Notes: "ultra-slim chassis • seamless ecosystem • battery stamina 18hrs • tactile keyboard",
    block3Notes: "tight thesis deadline • power cut in Phnom Penh • worked 6hrs uninterrupted at cafe",
    block4Notes: "vital lifeline • catastrophic workflow halt without it • future AI integration tool",
    modelAnswerExcerpt: "I would like to describe my MacBook Air, which has become an indispensable cornerstone of my academic life. In terms of its core architecture, its featherweight profile and seamless multitasking enable me to draft research papers effortlessly. I distinctly recall an occasion during finals week when a power outage struck my neighborhood..."
  },
  {
    id: "place",
    topicType: "A Place / Historical Site",
    icon: "🏛️",
    cueCardSample: "Describe a historical building or cultural site you visited.",
    bullets: [
      "Where this site is located",
      "When and why you decided to visit it",
      "What specific historical background it holds",
      "And explain what impressions it left on you"
    ],
    block1Notes: "Angkor Wat • Siem Reap • dry season 2024 • sunrise excursion",
    block2Notes: "sandstone bas-reliefs • massive moat • towering central quincunx towers",
    block3Notes: "walking through Eastern gallery • monk chanting at dawn • goosebumps / mystical ambiance",
    block4Notes: "profound reverence • testament to Khmer architectural genius • urgent heritage preservation",
    modelAnswerExcerpt: "The historical monument that left an indelible mark on me is Angkor Wat. Located in northwestern Cambodia, I had the privilege of exploring it at dawn earlier this year. What struck me first was the sheer monumental scale of the surrounding moat..."
  },
  {
    id: "person",
    topicType: "A Person / Mentor",
    icon: "👩‍🏫",
    cueCardSample: "Describe a person who inspired you to achieve a goal.",
    bullets: [
      "Who this person is and how you know them",
      "What qualities make them admirable",
      "What specific guidance or help they provided",
      "And explain how they influenced your personal growth"
    ],
    block1Notes: "High school literature teacher • Mrs. Vanna • 2021 pre-university",
    block2Notes: "meticulous feedback • infectious enthusiasm • compassionate yet demanding",
    block3Notes: "struggled with public speaking • coached me after school for debate competition",
    block4Notes: "cultivated self-confidence • taught me resilience • role model for leadership",
    modelAnswerExcerpt: "I would like to honor my secondary school literature teacher, Mrs. Vanna, who fundamentally reshaped my intellectual trajectory. She was renowned for her rigorous academic standards paired with boundless empathy..."
  }
];

export const PART2_GOLDEN_RULES = [
  "Never write full sentences during your 1-minute prep. Write 2–3 keywords and collocations per block.",
  "Follow the 4-Block Chronological flow (Past ➔ Present ➔ Story ➔ Future/Reflection) to easily fill 2 minutes without pausing.",
  "Never stop talking when you see the examiner writing notes. They are simply evaluating your grammar and vocabulary.",
  "If you run out of things to say about the cue card bullets, expand on your personal feelings or compare it to how other people view it."
];
