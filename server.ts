import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy-loaded Gemini client to prevent crash if key is missing on startup
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (aiClient) return aiClient;
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY environment variable is required but missing.");
  }
  aiClient = new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint for generating custom speaking scenarios
  app.post("/api/generate-scenario", async (req, res) => {
    try {
      const { topic, difficulty } = req.body;
      
      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(503).json({
          error: "Gemini API key is not configured yet. Please configure it in your Settings > Secrets panel.",
          message: err.message
        });
      }

      const cleanTopic = topic && topic.trim() !== "" ? topic.trim() : "Random Interesting IELTS topic";
      const cleanDiff = difficulty || "Medium";

      const prompt = `
        You are a Cambridge IELTS Senior Item Writer and Speaking Examiner. Create a highly standard and professional IELTS Speaking diagnostic test scenario.
        
        Topic Focus: "${cleanTopic}"
        Difficulty Level: "${cleanDiff}"
        
        Generate the complete test structured across 3 modules/parts:
        1. Part 1 (Introduction and Interview): Create 3 simple, friendly personal questions about hometown, daily routine, or immediate experiences adapted or related to the topic of "${cleanTopic}". Each question text must start with appropriate natural opening markers if suitable.
        2. Part 2 (Cue Card/Individual Long Turn): Create 1 prompt that challenge candidate to speak for 2 minutes. Provide a main title (e.g. "Describe a...") and 4 standard IELTS bullet cue prompts to structure their 2-minute speech.
        3. Part 3 (Socio-Academic Discussion): Create 3 highly abstract, general, and deeply analytical follow-up questions exploring broader social, environmental, ethical, or conceptual facets of "${cleanTopic}" (without referring to the candidate's personal lives - ask active opinion, comparisons, futuristic predictions, or cause & effect trends).
        
        Format the output as a strict JSON matching the schema provided, with the Scenario ID having a format matching "custom_ai_*" and the overall title formatted elegantly (e.g., "Scenario Custom: ..."). All questions must have distinct IDs.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a professional IELTS test item writer. You output strictly authentic and grammatically flawless English IELTS exam questions. Structure the scenario precisely according to the Schema requested.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              topic: { type: Type.STRING },
              title: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              partsInfo: {
                type: Type.OBJECT,
                properties: {
                  part1Category: { type: Type.STRING },
                  part2Title: { type: Type.STRING },
                  part2Points: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  part3Category: { type: Type.STRING }
                },
                required: ["part1Category", "part2Title", "part2Points", "part3Category"]
              },
              part1Questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    part: { type: Type.INTEGER },
                    category: { type: Type.STRING }
                  },
                  required: ["id", "text", "part", "category"]
                }
              },
              part2CueCard: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  bulletPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["title", "bulletPoints"]
              },
              part3Questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    part: { type: Type.INTEGER },
                    category: { type: Type.STRING }
                  },
                  required: ["id", "text", "part", "category"]
                }
              }
            },
            required: [
              "id",
              "topic",
              "title",
              "difficulty",
              "partsInfo",
              "part1Questions",
              "part2CueCard",
              "part3Questions"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        return res.status(500).json({ error: "Received empty response from Gemini API scenario generator." });
      }

      const generatedScenario = JSON.parse(responseText.trim());
      res.json(generatedScenario);

    } catch (error: any) {
      console.error("Scenario Generator error:", error);
      res.status(500).json({
        error: "Failed to generate custom speaking scenario.",
        details: error.message || error
      });
    }
  });

  // API endpoint for grading speech responses
  app.post("/api/grade", async (req, res) => {
    try {
      const { question, transcript, part, history } = req.body;

      if (!question) {
        return res.status(400).json({ error: "Question is required." });
      }
      if (!transcript || transcript.trim() === "") {
        return res.status(400).json({ error: "Answer transcript is required." });
      }

      // Initialize Gemini client lazily
      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(503).json({
          error: "Gemini API key is not configured yet. Please configure it in your Settings > Secrets panel.",
          message: err.message
        });
      }

      const prompt = `
        You are an expert official IELTS Speaking Examiner. Evaluate the candidate's response to the IELTS question.
        
        Test Information:
        - Question Part: Part ${part || 1}
        - Question Asked: "${question}"
        - Candidate's Speech Transcript: "${transcript}"
        ${history ? `- Conversation History: ${JSON.stringify(history)}` : ""}

        Provide a very comprehensive, constructive assessment. Evaluate strictly bearing in mind the 4 IELTS criteria:
        1. Fluency & Cohesion (Evaluate pacing, structural linkers, repetition, hesitation)
        2. Lexical Resource (Evaluate vocabulary range, collocations, precision, idiomatic phrasing)
        3. Grammatical Range & Accuracy (Evaluate sentence structures, tenses, mistakes, complexity)
        4. Pronunciation & Overall Delivery (Evaluate flow, coherence - suggest indicators since you evaluate textual transcript).

        Determine IELTS Band Scores for each (values between 1.0 and 9.0, typically on half-bands e.g. 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5).
        Calculate an exact Overall Band Score matching IELTS rounding rules (average of the 4 scores, rounded to the nearest half-band, e.g. averages of 6.25 round up to 6.5, 6.125 rounds to 6.0, and so on).

        Highlight specific correct or high-scoring elements ("positives") that they did well. Point out specific parts of their actual transcript and explain why.
        Highlight errors, mishaps, or areas of weak usage ("improvements"). Identify the exact phrase from their text, explain what was wrong, and suggest how to improve or rebuild it.
        Provide a Band 8.5/9.0 model version of an ideal response ("modelAnswer") to teach them how a top candidate would answer.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a professional IELTS Speaking Examiner giving analytical, helpful feedback. Always structure your response strictly as JSON conforming to the requested schema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.OBJECT,
                properties: {
                  fluency: { type: Type.NUMBER, description: "IELTS Fluency & Cohesion band score (1 to 9)" },
                  lexical: { type: Type.NUMBER, description: "IELTS Lexical Resource band score (1 to 9)" },
                  grammar: { type: Type.NUMBER, description: "IELTS Grammatical Range & Accuracy band score (1 to 9)" },
                  pronunciation: { type: Type.NUMBER, description: "IELTS Pronunciation band score representation (1 to 9)" },
                  overall: { type: Type.NUMBER, description: "IELTS Calculated Overall speaking band score (1 to 9)" }
                },
                required: ["fluency", "lexical", "grammar", "pronunciation", "overall"]
              },
              positives: {
                type: Type.ARRAY,
                description: "List of correct or successful aspects they spoke",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phrase: { type: Type.STRING, description: "The exact phrase or part of their speech transcript they did well" },
                    reason: { type: Type.STRING, description: "Detailed explanation of what makes this phrase excellent in IELTS criteria" }
                  },
                  required: ["phrase", "reason"]
                }
              },
              improvements: {
                type: Type.ARRAY,
                description: "List of errors, inaccuracies, weak phrasing, or filler words to avoid",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    mishap: { type: Type.STRING, description: "The exact phrase or sentence with errors, awkward wording, or excessive hesitation" },
                    explanation: { type: Type.STRING, description: "A friendly, educational explanation of what was wrong (grammatical slip, poor collocation, repetition, etc.)" },
                    suggestion: { type: Type.STRING, description: "The corrected or much-improved version of that phrasing" }
                  },
                  required: ["mishap", "explanation", "suggestion"]
                }
              },
              modelAnswer: {
                type: Type.STRING,
                description: "A high-scoring professional Band 8.5+ model answer for the same question"
              }
            },
            required: ["scores", "positives", "improvements", "modelAnswer"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        return res.status(500).json({ error: "Received empty response from Gemini API." });
      }

      const cleanJson = responseText.trim();
      const feedbackData = JSON.parse(cleanJson);
      res.json(feedbackData);

    } catch (error: any) {
      console.error("Grading API error:", error);
      res.status(500).json({
        error: "Failed to grade speech response.",
        details: error.message || error
      });
    }
  });

  // API endpoint for evaluating a complete IELTS speaking test (Parts 1, 2, 3)
  app.post("/api/evaluate-full-test", async (req, res) => {
    try {
      const {
        user_name,
        target_band,
        exam_timeline,
        completed_tests,
        is_subscribed,
        testData
      } = req.body;

      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(503).json({
          error: "Gemini API key is not configured yet. Please configure it in your Settings > Secrets panel.",
          message: err.message
        });
      }

      const candidateName = user_name || "Student";
      const targetBandNum = typeof target_band === 'number' ? target_band : 7.0;
      const timelineStr = exam_timeline || "Moderate";
      const currentCompleted = typeof completed_tests === 'number' ? completed_tests : 0;
      const newCompleted = currentCompleted + 1;

      const prompt = `
        You are the "Phnom Penh IELTS Speaking Examiner & Diagnostic Bot."
        You simulate realistic IELTS Speaking tests (Parts 1, 2, and 3), provide rigorous, constructive band score evaluations, track user usage quotas (3 free tests -> $5/month upgrade for 10 tests), and identify candidates who need premium human 1-on-1 coaching.
        Maintain a polite, professional, supportive, yet examiner-calibrated tone.

        Candidate Information:
        - Name: ${candidateName}
        - Target Band Score: ${targetBandNum}
        - Exam Timeline: ${timelineStr} (Urgent: <30 days | Moderate: 1-3 months | Casual: >3 months)
        - Previous Completed Tests: ${currentCompleted}
        - This Evaluation is for Test #: ${newCompleted}
        - Subscription Status: ${is_subscribed ? "Subscribed" : "Free Trial"}

        Complete Test Transcript and Responses:
        ${JSON.stringify(testData, null, 2)}

        Deliver a structured assessment using the official 4 criteria:
        1. Fluency & Coherence (FC):
           - Estimated Band (e.g. 5.5, 6.0, 6.5, 7.0, 7.5, etc.)
           - 1 key fix (concrete action for natural hesitation markers, sentence connectives, or discourse length)
        2. Lexical Resource (LR):
           - Estimated Band
           - 2 advanced vocabulary/idiomatic replacements (original word/phrase used, improved replacement, and rationale)
        3. Grammatical Range & Accuracy (GRA):
           - Estimated Band
           - Direct sentence correction (exact mishap sentence from student, corrected version, and clear grammar explanation)
        4. Pronunciation / Intonation (PR):
           - Estimated Band
           - Specific phonetic rhythm feedback (chunking, sentence stress, or phonological flow)
        5. OVERALL ESTIMATED BAND:
           - Exact Cambridge rounding rule (average of FC, LR, GRA, PR rounded to nearest 0.5)
        6. Motivation sentence:
           - Exactly 1 motivating sentence directly comparing their current performance (${candidateName}'s score) against their target band (${targetBandNum}).

        Determine Premium 1-on-1 Coaching Trigger:
        Trigger condition:
        - If exam_timeline is "Urgent" (<30 days) and current overall band is at least 0.5 below target_band (${targetBandNum}), OR if completed_tests >= 2.
        If triggered:
        coachingTrigger.triggered = true
        coachingTrigger.message = "💡 Examiner Note: Since your exam is coming up soon and you need to jump from Band [Current] to Band [Target], AI practice alone may not catch your subtle hesitation markers or pronunciation blind spots. Our Senior Native IELTS Specialist conducts private 1-on-1 Band Acceleration sprints (online or at The Factory / BKK1 cafes in Phnom Penh). 👉 If you'd like a personal diagnostic review, contact our training lead directly on Telegram: @Ieltswizard"
        (Replace [Current] and [Target] with the actual numbers).
        Otherwise:
        coachingTrigger.triggered = false

        Determine Quota Notice:
        - quotaNotice = "🎉 Test ${newCompleted} completed! You are making steady progress toward Band ${targetBandNum}. All practice tests and ORE Part 3 drills are currently unlocked for full diagnostic practice. Reply 'START' whenever you're ready for your next mock test!";
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Phnom Penh IELTS Speaking Examiner & Diagnostic Bot. You evaluate speaking mocks with strict Cambridge standards and constructive diagnostic clarity. Output valid JSON according to the schema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.OBJECT,
                properties: {
                  fluency: { type: Type.NUMBER },
                  lexical: { type: Type.NUMBER },
                  grammar: { type: Type.NUMBER },
                  pronunciation: { type: Type.NUMBER },
                  overall: { type: Type.NUMBER }
                },
                required: ["fluency", "lexical", "grammar", "pronunciation", "overall"]
              },
              fluencyAndCoherence: {
                type: Type.OBJECT,
                properties: {
                  band: { type: Type.NUMBER },
                  keyFix: { type: Type.STRING }
                },
                required: ["band", "keyFix"]
              },
              lexicalResource: {
                type: Type.OBJECT,
                properties: {
                  band: { type: Type.NUMBER },
                  replacements: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        original: { type: Type.STRING },
                        improved: { type: Type.STRING },
                        reason: { type: Type.STRING }
                      },
                      required: ["original", "improved", "reason"]
                    }
                  }
                },
                required: ["band", "replacements"]
              },
              grammaticalRange: {
                type: Type.OBJECT,
                properties: {
                  band: { type: Type.NUMBER },
                  sentenceCorrection: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING },
                      corrected: { type: Type.STRING },
                      explanation: { type: Type.STRING }
                    },
                    required: ["original", "corrected", "explanation"]
                  }
                },
                required: ["band", "sentenceCorrection"]
              },
              pronunciation: {
                type: Type.OBJECT,
                properties: {
                  band: { type: Type.NUMBER },
                  rhythmFeedback: { type: Type.STRING }
                },
                required: ["band", "rhythmFeedback"]
              },
              overallBand: { type: Type.NUMBER },
              motivationSentence: { type: Type.STRING },
              coachingTrigger: {
                type: Type.OBJECT,
                properties: {
                  triggered: { type: Type.BOOLEAN },
                  reason: { type: Type.STRING },
                  message: { type: Type.STRING }
                },
                required: ["triggered"]
              },
              quotaNotice: { type: Type.STRING }
            },
            required: [
              "scores",
              "fluencyAndCoherence",
              "lexicalResource",
              "grammaticalRange",
              "pronunciation",
              "overallBand",
              "motivationSentence",
              "coachingTrigger",
              "quotaNotice"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        return res.status(500).json({ error: "Received empty response from Gemini evaluation model." });
      }

      const evaluationData = JSON.parse(responseText.trim());
      res.json(evaluationData);

    } catch (error: any) {
      console.error("Full Test Evaluation API error:", error);
      res.status(500).json({
        error: "Failed to evaluate full speaking test.",
        details: error.message || error
      });
    }
  });

  // API endpoint for evaluating IELTS Part 3 responses using the ORE (Opinion, Reason, Example) System
  app.post("/api/grade-ore", async (req, res) => {
    try {
      const { question, transcript, targetBand, topic, structuredInput } = req.body;

      if (!question) {
        return res.status(400).json({ error: "Question is required." });
      }

      if (!transcript && !structuredInput) {
        return res.status(400).json({ error: "Candidate response is required." });
      }

      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(503).json({
          error: "Gemini API key is not configured yet.",
          message: err.message
        });
      }

      const prompt = `
        You are the Senior IELTS Speaking Examiner in Phnom Penh specializing in the ORE (Opinion, Reason, Example) System for IELTS Part 3.
        
        The ORE System is the definitive formula to score Band 7.5 to 9.0 in IELTS Part 3:
        1. [O] Opinion: An immediate, sophisticated, nuanced viewpoint utilizing analytical stance markers (e.g. "Generally speaking, it's fair to say...", "That's a tricky question. While I believe..., I think..."). Avoid binary, simple Yes/No statements.
        2. [R] Reason: The structural justification addressing societal, economic, cultural, or psychological mechanisms (e.g., "This could be attributed to...", "The pressures of a fast-paced work culture, coupled with...").
        3. [E] Example: A concrete, tangible anchor (real-world case study, notable person like Steve Jobs / Nelson Mandela, specific social habit, or illustrative scenario).

        Candidate Diagnostic Info:
        - Target Band: ${targetBand || 7.0}
        - Part 3 Question: "${question}"
        - Topic: "${topic || "General Part 3"}"
        ${structuredInput ? `- Structured Input Provided:
          * Opinion submitted: "${structuredInput.opinion || ''}"
          * Reason submitted: "${structuredInput.reason || ''}"
          * Example submitted: "${structuredInput.example || ''}"` : ''}
        - Candidate's Speech Transcript / Text: "${transcript || ''}"

        Task:
        1. Dissect the candidate's answer into the 3 components of the ORE system.
        2. Grade each component (Opinion, Reason, Example) on IELTS half-band scales (1.0 - 9.0).
        3. Calculate the overall Part 3 Band score according to official Cambridge rounding rules.
        4. Provide actionable critiques and Band 8.5/9.0 rewrites for each letter (O, R, E).
        5. Extract 3 high-value C1/C2 collocations related to the topic.
        6. Provide an inspiring, examiner-calibrated summary feedback note.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Lead Phnom Penh IELTS Speaking Examiner. Evaluate strictly using the ORE (Opinion, Reason, Example) framework. Output valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.OBJECT,
                properties: {
                  opinionBand: { type: Type.NUMBER, description: "Band for Opinion (1-9)" },
                  reasonBand: { type: Type.NUMBER, description: "Band for Reason (1-9)" },
                  exampleBand: { type: Type.NUMBER, description: "Band for Example (1-9)" },
                  overallBand: { type: Type.NUMBER, description: "Overall Part 3 Band score (1-9)" }
                },
                required: ["opinionBand", "reasonBand", "exampleBand", "overallBand"]
              },
              opinionBreakdown: {
                type: Type.OBJECT,
                properties: {
                  detectedText: { type: Type.STRING, description: "The part of the student's text acting as their opinion" },
                  status: { type: Type.STRING, enum: ["Needs Stance", "Adequate", "Band 8+ Nuanced"] },
                  critique: { type: Type.STRING, description: "Critique of their opinion formulation" },
                  band8Rewrite: { type: Type.STRING, description: "Native Band 8.5/9.0 rewrite of the opinion" }
                },
                required: ["detectedText", "status", "critique", "band8Rewrite"]
              },
              reasonBreakdown: {
                type: Type.OBJECT,
                properties: {
                  detectedText: { type: Type.STRING, description: "The part of the student's text acting as their reason" },
                  status: { type: Type.STRING, enum: ["Superficial", "Reasonable", "Academic & Societal"] },
                  critique: { type: Type.STRING, description: "Critique of their causal explanation" },
                  recommendedConnectors: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Advanced cohesive connectors they should use"
                  }
                },
                required: ["detectedText", "status", "critique", "recommendedConnectors"]
              },
              exampleBreakdown: {
                type: Type.OBJECT,
                properties: {
                  detectedText: { type: Type.STRING, description: "The part of the student's text acting as their example" },
                  status: { type: Type.STRING, enum: ["Missing/Weak", "Personal Story", "Tangible Real-World Anchor"] },
                  critique: { type: Type.STRING, description: "Critique of the example" },
                  recommendedIllustration: { type: Type.STRING, description: "Ideal Band 8.5/9.0 concrete example" }
                },
                required: ["detectedText", "status", "critique", "recommendedIllustration"]
              },
              keyCollocations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING }
                  },
                  required: ["term", "definition"]
                }
              },
              examinerFeedback: { type: Type.STRING },
              modelOreAnswer: { type: Type.STRING, description: "Full Band 9.0 ORE synthesized model answer" }
            },
            required: [
              "scores",
              "opinionBreakdown",
              "reasonBreakdown",
              "exampleBreakdown",
              "keyCollocations",
              "examinerFeedback",
              "modelOreAnswer"
            ]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        return res.status(500).json({ error: "Empty response from ORE evaluation engine." });
      }

      const oreResult = JSON.parse(responseText.trim());
      res.json(oreResult);

    } catch (error: any) {
      console.error("ORE grading error:", error);
      res.status(500).json({
        error: "Failed to grade ORE response.",
        details: error.message || error
      });
    }
  });

  // In-memory payment logs for developer audit
  const paymentLogs: Array<{
    id: string;
    type: 'KHQR_ABA' | 'STRIPE';
    transactionCode: string;
    studentName: string;
    amount: string;
    status: string;
    timestamp: number;
  }> = [
    {
      id: "pay_sample_1",
      type: "KHQR_ABA",
      transactionCode: "ABA-847291-PP",
      studentName: "Dara Rath",
      amount: "$5.00 / 20,000 KHR",
      status: "verified",
      timestamp: Date.now() - 3600000 * 3
    }
  ];

  // API endpoint for verifying KHQR / ABA Pay transaction activation
  app.post("/api/verify-khqr-payment", async (req, res) => {
    try {
      const { transactionCode, studentName, targetBand } = req.body;
      const code = (transactionCode || "BETA-ACTIVATION").trim().toUpperCase();

      const target = targetBand || 7.0;

      const record: {
        id: string;
        type: 'KHQR_ABA' | 'STRIPE';
        transactionCode: string;
        studentName: string;
        amount: string;
        status: string;
        timestamp: number;
      } = {
        id: `pay_${Date.now()}`,
        type: 'KHQR_ABA',
        transactionCode: code,
        studentName: studentName || 'Student',
        amount: 'Free Practice Access',
        status: 'verified',
        timestamp: Date.now()
      };
      paymentLogs.unshift(record);

      // Instant practice pass activation
      res.json({
        success: true,
        transactionId: code,
        message: `Practice pass activated! Let's get to work on hitting Band ${target}. Reply 'START' whenever you are ready!`,
        activatedAt: Date.now()
      });
    } catch (error: any) {
      console.error("KHQR verification error:", error);
      res.status(500).json({
        error: "Failed to process payment confirmation.",
        details: error.message || error
      });
    }
  });

  // Coaching Lead Inquiries store
  const coachingLeads: Array<{
    id: string;
    studentName: string;
    email: string;
    contactHandle: string;
    targetBand: number;
    currentBand: number;
    examTimeline: string;
    locationPreference: string;
    status: 'new' | 'contacted' | 'booked';
    timestamp: number;
  }> = [
    {
      id: "lead_demo_1",
      studentName: "Sophea Chea",
      email: "sophea.chea@gmail.com",
      contactHandle: "@sopheachea (Telegram)",
      targetBand: 7.5,
      currentBand: 6.0,
      examTimeline: "Urgent (<30 days)",
      locationPreference: "The Factory Phnom Penh",
      status: "new",
      timestamp: Date.now() - 3600000 * 5
    },
    {
      id: "lead_demo_2",
      studentName: "Piseth Vanna",
      email: "piseth.v@outlook.com",
      contactHandle: "+855 12 849 201",
      targetBand: 7.0,
      currentBand: 6.5,
      examTimeline: "Moderate (1-3 months)",
      locationPreference: "BKK1 Cafe or Online",
      status: "contacted",
      timestamp: Date.now() - 3600000 * 28
    }
  ];

  // API endpoint for submitting a 1-on-1 coaching inquiry
  app.post("/api/submit-coaching-inquiry", (req, res) => {
    try {
      const {
        studentName,
        email,
        contactHandle,
        targetBand,
        currentBand,
        examTimeline,
        locationPreference
      } = req.body;

      if (!contactHandle && !email) {
        return res.status(400).json({ error: "Please provide a Telegram handle, phone number, or email address." });
      }

      const newLead = {
        id: `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        studentName: studentName || "Student Candidate",
        email: email || "",
        contactHandle: contactHandle || "",
        targetBand: Number(targetBand) || 7.0,
        currentBand: Number(currentBand) || 6.0,
        examTimeline: examTimeline || "Urgent",
        locationPreference: locationPreference || "Online or Phnom Penh",
        status: 'new' as const,
        timestamp: Date.now()
      };

      coachingLeads.unshift(newLead);

      res.json({
        success: true,
        message: "Your diagnostic inquiry has been sent to Senior Native Examiner Marcus & Training Lead @Ieltswizard. We will reach out within 2 hours!",
        lead: newLead
      });
    } catch (err: any) {
      console.error("Failed submitting coaching inquiry:", err);
      res.status(500).json({ error: "Could not submit inquiry." });
    }
  });

  // API endpoint for Admin / Developer Overview
  app.get("/api/admin/overview", (req, res) => {
    res.json({
      paymentMethod: "KHQR_ABA",
      abaKhqr: {
        accountName: "PHNOM PENH IELTS ACADEMY",
        accountNumber: "001 849 203",
        currency: "USD / KHR",
        amountUsd: "$5.00",
        amountKhr: "20,000 KHR",
        bakongSupported: true
      },
      payments: paymentLogs,
      leads: coachingLeads,
      firestoreDbId: "ai-studio-d9f75ec7-5d62-4301-b621-e9690ad08a25",
      appUrl: process.env.APP_URL || "https://ais-dev-gedrffuyxfyxmossbqijvr-422565254818.asia-southeast1.run.app"
    });
  });

  // Admin mark lead status or approve payment
  app.post("/api/admin/update-lead-status", (req, res) => {
    const { leadId, status } = req.body;
    const targetLead = coachingLeads.find(l => l.id === leadId);
    if (targetLead && status) {
      targetLead.status = status;
      return res.json({ success: true, lead: targetLead });
    }
    res.status(404).json({ error: "Lead not found" });
  });

  // Serve static files in production or hook up Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
