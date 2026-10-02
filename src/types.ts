export interface IELTSScores {
  fluency: number; // 1-9
  lexical: number; // 1-9
  grammar: number; // 1-9
  pronunciation: number; // 1-9
  overall: number; // 1-9
}

export type ExamTimeline = 'Urgent' | 'Moderate' | 'Casual';
export type CurrentStage = 'ONBOARDING' | 'TEST_PART1' | 'TEST_PART2' | 'TEST_PART3' | 'EVALUATION' | 'PAYWALL';

export interface UserProfileState {
  user_name: string;
  target_band: number;
  exam_timeline: ExamTimeline;
  official_test_date?: string;
  completed_tests: number;
  is_subscribed: boolean;
  current_stage: CurrentStage;
}

export interface CriteriaFeedbackItem {
  band: number;
  feedback: string;
}

export interface FullTestEvaluation {
  scores: IELTSScores;
  fluencyAndCoherence: {
    band: number;
    keyFix: string;
  };
  lexicalResource: {
    band: number;
    replacements: Array<{
      original: string;
      improved: string;
      reason: string;
    }>;
  };
  grammaticalRange: {
    band: number;
    sentenceCorrection: {
      original: string;
      corrected: string;
      explanation: string;
    };
  };
  pronunciation: {
    band: number;
    rhythmFeedback: string;
  };
  overallBand: number;
  motivationSentence: string;
  coachingTrigger: {
    triggered: boolean;
    reason?: string;
    message?: string;
  };
  quotaNotice: string;
}

export interface QuestionFeedback {
  originalTranscript: string;
  scores: IELTSScores;
  positives: Array<{
    phrase: string;
    reason: string;
  }>;
  improvements: Array<{
    mishap: string;
    explanation: string;
    suggestion: string;
  }>;
  modelAnswer: string;
}

export interface ExamQuestion {
  id: string;
  text: string;
  part: 1 | 2 | 3;
  category: string;
}

export interface ExamSession {
  id: string;
  currentPart: 1 | 2 | 3;
  currentQuestionIndex: number;
  part1Questions: ExamQuestion[];
  part2CueCard: {
    title: string;
    bulletPoints: string[];
  };
  part3Questions: ExamQuestion[];
  answers: Record<string, {
    transcript: string;
    feedback?: QuestionFeedback;
  }>;
  status: 'idle' | 'part1' | 'part2_prep' | 'part2_speak' | 'part3' | 'completed';
  createdAt: number;
}

export interface CumulativeStats {
  totalTests: number;
  avgFluency: number;
  avgLexical: number;
  avgGrammar: number;
  avgPronunciation: number;
  avgOverall: number;
  lastTestDate?: number;
}
