import { ExamQuestion } from "../types";

export interface TestScenario {
  id: string;
  topic: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  partsInfo: {
    part1Category: string;
    part2Title: string;
    part2Points: string[];
    part3Category: string;
  };
  part1Questions: ExamQuestion[];
  part2CueCard: {
    title: string;
    bulletPoints: string[];
  };
  part3Questions: ExamQuestion[];
}

export const SCENARIOS: TestScenario[] = [
  {
    id: "scenario_hometown_technology",
    topic: "Hometown & Artificial Intelligence",
    title: "Scenario A: Modern Roots",
    difficulty: "Medium",
    partsInfo: {
      part1Category: "Hometown & Daily Routine",
      part2Title: "Describe a useful piece of technology",
      part2Points: [
        "What technology it is",
        "How often you use it",
        "What benefit it brings to your life",
        "And explain if you think you could live without it"
      ],
      part3Category: "The Future & Ethics of Tech"
    },
    part1Questions: [
      {
        id: "p1_q1",
        text: "Let's talk about your hometown. Where is your hometown located?",
        part: 1,
        category: "Hometown"
      },
      {
        id: "p1_q2",
        text: "What do you like most about living in your hometown?",
        part: 1,
        category: "Hometown"
      },
      {
        id: "p1_q3",
        text: "Would you say your hometown is a suitable place for young people to grow up?",
        part: 1,
        category: "Hometown"
      }
    ],
    part2CueCard: {
      title: "Describe a modern electronic device (like a phone, laptop, or smart hub) that is highly essential to your work or daily life.",
      bulletPoints: [
        "What key features make this device essential",
        "When and how you first started using it",
        "How it alters your productivity or recreation",
        "And explain how your daily structure would change if it suddenly disappeared."
      ]
    },
    part3Questions: [
      {
        id: "p3_q1",
        text: "Do you believe children should be allowed to use personal electronic devices from a very young age?",
        part: 3,
        category: "Technology in Society"
      },
      {
        id: "p3_q2",
        text: "In what ways has artificial intelligence already influenced contemporary workplaces?",
        part: 3,
        category: "Artificial Intelligence"
      },
      {
        id: "p3_q3",
        text: "Some people argue that virtual interaction is gradually replacing face-to-face human contact. Do you consider this a positive or negative development?",
        part: 3,
        category: "Social Dynamics"
      }
    ]
  },
  {
    id: "scenario_travel_culture",
    topic: "Travel & Cultural Heritage",
    title: "Scenario B: Global Wanderer",
    difficulty: "Medium",
    partsInfo: {
      part1Category: "Travel & Leisure",
      part2Title: "Describe a historical building you visited",
      part2Points: [
        "Where this building is located",
        "When and why you decided to visit it",
        "What specific historical background it holds",
        "And explain what impressions it left on you"
      ],
      part3Category: "Tourism & Heritage Conservation"
    },
    part1Questions: [
      {
        id: "p1_travel_q1",
        text: "Do you enjoy travelling to foreign destinations, or do you prefer domestic trips?",
        part: 1,
        category: "Travel"
      },
      {
        id: "p1_travel_q2",
        text: "What has been the most memorable journey you have taken in recent years?",
        part: 1,
        category: "Travel"
      },
      {
        id: "p1_travel_q3",
        text: "How do you typically prepare before embarking on a long vacation?",
        part: 1,
        category: "Travel"
      }
    ],
    part2CueCard: {
      title: "Describe a historical site, monument, or building in your country or abroad that you have visited.",
      bulletPoints: [
        "Where exactly it is constructed",
        "Under what circumstances you visited this location",
        "What you learned about its cultural or historical value",
        "And explain why preserving this site is valuable to the community."
      ]
    },
    part3Questions: [
      {
        id: "p3_travel_q1",
        text: "Should governments invest taxpayer funds into restoring ancient monuments, or prioritize modern infrastructure?",
        part: 3,
        category: "Conservation Funding"
      },
      {
        id: "p3_travel_q2",
        text: "How has international block tourism impacted the environment and local traditions of popular sights?",
        part: 3,
        category: "Impact of Tourism"
      },
      {
        id: "p3_travel_q3",
        text: "Do you think museums should make all their cultural exhibitions free of charge to the public?",
        part: 3,
        category: "Cultural Accessibility"
      }
    ]
  },
  {
    id: "scenario_leisure_health",
    topic: "Health, Habits & Exercise",
    title: "Scenario C: Vitality & Balance",
    difficulty: "Easy",
    partsInfo: {
      part1Category: "Health and Habits",
      part2Title: "Describe a sport or active hobby you like",
      part2Points: [
        "What physical activity it is",
        "Where and when you participate in it",
        "What gear or companion you require",
        "And explain how it contributes to your well-being."
      ],
      part3Category: "Public Wellness & Health Education"
    },
    part1Questions: [
      {
        id: "p1_health_q1",
        text: "What do you do to keep yourself healthy and fit in your routine?",
        part: 1,
        category: "Health"
      },
      {
        id: "p1_health_q2",
        text: "Do you have any dietary habits that you try to follow regularly?",
        part: 1,
        category: "Health"
      },
      {
        id: "p1_health_q3",
        text: "Did you play more active sports when you were a child compared to now?",
        part: 1,
        category: "Health"
      }
    ],
    part2CueCard: {
      title: "Describe an outdoor sport, active hobby, or physical exercise that you thoroughly enjoy playing or practicing.",
      bulletPoints: [
        "Who got you interested in this sport or activity",
        "How difficult it is to learn and master",
        "How frequently you find time for it in your busy week",
        "And explain how this activity positively alters both your physical and mental energy levels."
      ]
    },
    part3Questions: [
      {
        id: "p3_health_q1",
        text: "Is it the responsibility of school systems or families to foster healthy lifestyles in children?",
        part: 3,
        category: "Youth Health Responsibility"
      },
      {
        id: "p3_health_q2",
        text: "Do you think professional athletes are overpaid for what they contribute to modern society?",
        part: 3,
        category: "Sports Economy"
      },
      {
        id: "p3_health_q3",
        text: "Are modern-day stresses making it harder for people to maintain a healthy work-life integration?",
        part: 3,
        category: "Stress and Lifestyle"
      }
    ]
  }
];

export const EXAMINERS = [
  {
    id: "ex_victoria",
    name: "Tutor Victoria",
    voice: "British (Academic)",
    avatar: "👩‍🏫",
    accentDescription: "Clear, encouraging RP (Received Pronunciation) standard accent. Focused on vocabulary collocations.",
    greeting: "Hello, model candidate! I am Victoria. I will be your IELTS speaking examiner today. Let's unlock your potential with professional metrics."
  },
  {
    id: "ex_albert",
    name: "Examiner Albert",
    voice: "Australian (General)",
    avatar: "👨‍🏫",
    accentDescription: "Friendly but strict down-under flow. Focuses heavily on cohesion and active linking words.",
    greeting: "Good day! Albert here. I'm excited to hear your perspective and evaluate your command under key pressure criteria."
  }
];

export const STRATEGY_STEPS = [
  {
    title: "Part 1 Strategy: Direct & Expand",
    subtitle: "The 3-Sentence Structure",
    details: "Many candidates fail Part 1 by giving overly curt answers, or talking so long they repeat themselves. Aim for 2-4 sentences.",
    steps: [
      { name: "Direct Answer", desc: "Respond directly using rich synonyms (e.g., instead of 'I like computer matches', say 'I have always been deeply passionate about electronic gaming')." },
      { name: "Supportive Reason", desc: "State 'why' with subordinating conjunctions (because, since, as...)." },
      { name: "Concrete Example/Detail", desc: "Inject a personal detail. (e.g., 'Specifically, I tend to allocate a couple of hours every Saturday morning to unwind...')." }
    ],
    goldenRule: "Avoid simply saying 'Yes' or 'No'. Build conversational momentum directly!"
  },
  {
    title: "Part 2 Strategy: Mastering the 2-Minute Long Turn",
    subtitle: "PPF (Past-Present-Future) and Detailed Imagery",
    details: "You are given 1 minute to plan. Use your note paper to write keywords, not full sentences. Then, speak continuously for 2 minutes to display lexical stamina.",
    steps: [
      { name: "Chronological flow", desc: "Structure your cue card answer across timelines (e.g. background history, current reality, and speculative developments)." },
      { name: "Fill the Time", desc: "Keep speaking until the examiner stops you. Signal transitions using cohesive markers like 'Moving on to...', 'In terms of...', 'Another vital aspect is...'" },
      { name: "High-level vocabulary", desc: "Introduce descriptive adjectives, phrasal verbs, and emotional details to demonstrate natural expressiveness." }
    ],
    goldenRule: "Never stop early! Speak until the countdown is completely green or the examiner interrupts."
  },
  {
    title: "Part 3 Strategy: Abstract & Academic",
    subtitle: "The OREO Method (Opinion, Reason, Example, Alternative/Opinion)",
    details: "Part 3 moves away from 'you' and targets general, abstract, or societal issues. Do not speak about your personal routine. Speak about 'the public', 'societies', 'nations', or 'generations'.",
    steps: [
      { name: "O - Opinion", desc: "Present a clear viewpoint using advanced stance markers ('From my standpoint, it is highly arguable that...')." },
      { name: "R - Reason", desc: "Provide societal or economic rationale ('This is primarily attributable to the rapid globalization trend...')." },
      { name: "E - Example", desc: "Incorporate a broad, hypothetical or real example ('Take, for instance, contemporary Scandinavian policies regarding screen-time bounds...')." },
      { name: "O - Alternative/Outcome", desc: "Conclude by stating the alternative scenario ('Conversely, should governments fail to intervene, we might witness further communal fragmentation...')." }
    ],
    goldenRule: "Always speak broadly. Use formal academic vocabulary, passives, and conditional structures."
  }
];

export const IELTS_CRITERIA_EXPLANATION = [
  {
    name: "Fluency & Cohesion",
    weight: "25%",
    highScoring: "Smooth pacing, natural pauses rather than structural stops, continuous expansion without self-repetition, and abundant cohesive devices (e.g., 'Consequently', 'On the flip side', 'To illustrate this...').",
    avoid: "Excessive filled pauses ('uhm', 'err'), long silent gaps while searching for simple structures, or repeating identical words consecutively."
  },
  {
    name: "Lexical Resource",
    weight: "25%",
    highScoring: "Extensive, precise vocabulary, highly functional collocation integration, idiomatic phrases (e.g., 'over the moon', 'costs an arm and a leg', 'at the crossroads'), and flexible synonym substitution.",
    avoid: "Overreliance on basic words ('good', 'bad', 'happy', 'nice'), or using idiomatic tools incorrectly in forced grammatical slots."
  },
  {
    name: "Grammatical Range",
    weight: "25%",
    highScoring: "Diverse array of complex structures (conditionals, relative clauses, passive voice, modal perfect tenses like 'should have taken', and gerund subjects), combined with clean verb conjugations.",
    avoid: "Consistent reliance on single-clause simple sentences, persistent subject-verb agreement slips, or pronoun mismatches."
  },
  {
    name: "Pronunciation & Coherence",
    weight: "25%",
    highScoring: "Highly intelligible delivery, natural sentence stress, correct syllable emphasis, variable intonation matching emotion, and appropriate phonological chunking.",
    avoid: "Monotonous pitch, rushing without chunk-pauses, or mispronouncing critical core terms which hinders cognitive layout comprehension."
  }
];
