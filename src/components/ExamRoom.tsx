import React, { useState, useEffect, useRef } from 'react';
import { SCENARIOS, TestScenario } from '../data/ieltsQuestions';
import { ExamQuestion, QuestionFeedback, FullTestEvaluation, CurrentStage, ExamTimeline } from '../types';
import {
  Mic, MicOff, Play, Pause, Square, ArrowRight, CheckCircle2,
  AlertTriangle, RefreshCw, HelpCircle, Loader2, Sparkles, BookOpen, Clock, Heart, Volume2, Plus,
  CreditCard, Lock, Shield, X, Check, QrCode, MessageSquare, Send, ExternalLink, Calendar, User, Target, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import KhqrPaymentModal from './KhqrPaymentModal';
import CoachingBookingModal from './CoachingBookingModal';
import Part2WorksheetModal from './Part2WorksheetModal';

interface ExamRoomProps {
  onFeedbackSaved: (log: {
    question: string;
    part: number;
    feedback: QuestionFeedback;
  }) => void;
  onTestCompleted: () => void;
}

export default function ExamRoom({ onFeedbackSaved, onTestCompleted }: ExamRoomProps) {
  const { 
    userName, 
    targetBand, 
    examTimeline, 
    completedTests, 
    isSubscribed, 
    currentStage, 
    updateUserState, 
    setCurrentStage, 
    saveTestToFirebase,
    upgradeToPremium 
  } = useAuth();

  // Selected scenario
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const currentScenario = SCENARIOS[scenarioIndex % SCENARIOS.length];

  // Stage 1: Onboarding form fields
  const [onboardName, setOnboardName] = useState(userName || '');
  const [onboardBand, setOnboardBand] = useState<number>(targetBand || 7.0);
  const [onboardTimeline, setOnboardTimeline] = useState<ExamTimeline>(examTimeline || 'Moderate');
  const [officialDateStr, setOfficialDateStr] = useState<string>('');

  // Audio Examiner TTS Voice toggle
  const [examinerVoiceEnabled, setExaminerVoiceEnabled] = useState(true);

  // Test execution state
  const [part1Index, setPart1Index] = useState(0);
  const [part3Index, setPart3Index] = useState(0);

  // Part 1 Answers
  const [part1Answers, setPart1Answers] = useState<Array<{ question: string; transcript: string }>>([]);
  // Part 2 Cue card prep & answer
  const [part2PrepTime, setPart2PrepTime] = useState(60);
  const [part2PrepActive, setPart2PrepActive] = useState(false);
  const [part2Notes, setPart2Notes] = useState('');
  const [part2SpeakTime, setPart2SpeakTime] = useState(120);
  const [part2SpeakActive, setPart2SpeakActive] = useState(false);
  const [part2Answer, setPart2Answer] = useState<{ cueCard: any; transcript: string }>({
    cueCard: currentScenario.part2CueCard,
    transcript: ''
  });
  // Part 3 Answers
  const [part3Answers, setPart3Answers] = useState<Array<{ question: string; transcript: string }>>([]);

  // Active answer transcript input
  const [activeTranscript, setActiveTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Evaluation results
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<FullTestEvaluation | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);

  // Paywall modal trigger
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Start command input for Quota rule
  const [startInputText, setStartInputText] = useState('');

  // Telegram coaching consultation modal
  const [showCoachingModal, setShowCoachingModal] = useState(false);

  // Part 2 Structure Worksheet & PDF Modal
  const [showPart2Worksheet, setShowPart2Worksheet] = useState(false);

  // Web Speech refs
  const recognitionRef = useRef<any>(null);
  const prepTimerRef = useRef<NodeJS.Timeout | null>(null);
  const speakTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSpeechSupported(false);
    } else {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setActiveTranscript(prev => prev + finalTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      stopRecording();
      clearTimers();
    };
  }, []);

  // Manage recording stopwatch
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Manage Part 2 Prep Countdown
  useEffect(() => {
    if (part2PrepActive && part2PrepTime > 0) {
      prepTimerRef.current = setInterval(() => {
        setPart2PrepTime(prev => {
          if (prev <= 1) {
            clearInterval(prepTimerRef.current!);
            setPart2PrepActive(false);
            speakExaminerQuestion("Your one minute preparation time is up. Please begin speaking for one to two minutes.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    }
    return () => {
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    };
  }, [part2PrepActive, part2PrepTime]);

  // Manage Part 2 Speak Stopwatch Countdown
  useEffect(() => {
    if (part2SpeakActive && part2SpeakTime > 0) {
      speakTimerRef.current = setInterval(() => {
        setPart2SpeakTime(prev => {
          if (prev <= 1) {
            clearInterval(speakTimerRef.current!);
            setPart2SpeakActive(false);
            stopRecording();
            speakExaminerQuestion("Thank you. That brings us to the end of Part two.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (speakTimerRef.current) clearInterval(speakTimerRef.current);
    }
    return () => {
      if (speakTimerRef.current) clearInterval(speakTimerRef.current);
    };
  }, [part2SpeakActive, part2SpeakTime]);

  const clearTimers = () => {
    if (prepTimerRef.current) clearInterval(prepTimerRef.current);
    if (speakTimerRef.current) clearInterval(speakTimerRef.current);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
  };

  // Examiner Text-to-Speech
  const speakExaminerQuestion = (text: string) => {
    if (!examinerVoiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95; // Cambridge examiner steady pace
      utterance.pitch = 1.0;
      
      const voices = window.speechSynthesis.getVoices();
      const britishVoice = voices.find(v => v.lang.includes('en-GB') || v.name.includes('British') || v.name.includes('UK'));
      if (britishVoice) {
        utterance.voice = britishVoice;
      }
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn("Speech synthesis notice:", err);
    }
  };

  const startRecording = () => {
    if (!speechSupported || !recognitionRef.current) return;
    try {
      recognitionRef.current.start();
    } catch {
      // recognition might already be active
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // Speak prompt when question changes
  useEffect(() => {
    if (currentStage === 'TEST_PART1') {
      const q = currentScenario.part1Questions[part1Index]?.text;
      if (q) speakExaminerQuestion(q);
    } else if (currentStage === 'TEST_PART2') {
      speakExaminerQuestion(`Now for Part 2. ${currentScenario.part2CueCard.title}. You have one minute to prepare.`);
    } else if (currentStage === 'TEST_PART3') {
      const q = currentScenario.part3Questions[part3Index]?.text;
      if (q) speakExaminerQuestion(q);
    }
  }, [currentStage, part1Index, part3Index, scenarioIndex]);

  // STAGE 1: Submit Onboarding
  const handleStartFromOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserState({
      user_name: onboardName.trim() || 'Student',
      target_band: onboardBand,
      exam_timeline: onboardTimeline,
      official_test_date: officialDateStr || undefined,
      current_stage: 'TEST_PART1'
    });
    // Reset test answers
    setPart1Answers([]);
    setPart1Index(0);
    setPart2Answer({ cueCard: currentScenario.part2CueCard, transcript: '' });
    setPart3Answers([]);
    setPart3Index(0);
    setActiveTranscript('');
  };

  // STAGE 2: Advance Part 1
  const handleAdvancePart1 = () => {
    stopRecording();
    const currentQ = currentScenario.part1Questions[part1Index];
    const newAnswers = [
      ...part1Answers,
      {
        question: currentQ.text,
        transcript: activeTranscript.trim() || "(Brief spoken response provided)"
      }
    ];
    setPart1Answers(newAnswers);
    setActiveTranscript('');

    if (part1Index < 2) {
      setPart1Index(part1Index + 1);
    } else {
      // Completed all 3 questions in Part 1 -> Move to Part 2
      setCurrentStage('TEST_PART2');
      setPart2PrepTime(60);
      setPart2PrepActive(false);
      setPart2Notes('');
      setPart2SpeakTime(120);
      setPart2SpeakActive(false);
    }
  };

  // STAGE 2: Part 2 Handlers
  const handleStartPrep = () => {
    setPart2PrepActive(true);
  };

  const handleStartPart2Speaking = () => {
    setPart2PrepActive(false);
    setPart2SpeakActive(true);
    startRecording();
  };

  const handleAdvancePart2 = () => {
    stopRecording();
    setPart2SpeakActive(false);
    setPart2Answer({
      cueCard: currentScenario.part2CueCard,
      transcript: activeTranscript.trim() || (part2Notes ? `[Notes: ${part2Notes}]` : "(Long turn speech completed)")
    });
    setActiveTranscript('');
    setCurrentStage('TEST_PART3');
    setPart3Index(0);
  };

  // STAGE 2: Advance Part 3
  const handleAdvancePart3 = () => {
    stopRecording();
    const currentQ = currentScenario.part3Questions[part3Index];
    const newAnswers = [
      ...part3Answers,
      {
        question: currentQ.text,
        transcript: activeTranscript.trim() || "(Analytical discussion response provided)"
      }
    ];
    setPart3Answers(newAnswers);
    setActiveTranscript('');

    if (part3Index < currentScenario.part3Questions.length - 1) {
      setPart3Index(part3Index + 1);
    } else {
      // Finished Part 3! Proceed to Full Evaluation
      triggerFullEvaluation(newAnswers);
    }
  };

  // STAGE 3: Full Evaluation Call
  const triggerFullEvaluation = async (finalPart3Answers: Array<{ question: string; transcript: string }>) => {
    setIsEvaluating(true);
    setEvaluationError(null);
    setCurrentStage('EVALUATION');

    const testPayload = {
      scenarioTitle: currentScenario.title,
      part1: part1Answers,
      part2: {
        cueCard: currentScenario.part2CueCard,
        transcript: part2Answer.transcript || "(Part 2 Long Turn delivered)"
      },
      part3: finalPart3Answers
    };

    try {
      const response = await fetch('/api/evaluate-full-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: userName,
          target_band: targetBand,
          exam_timeline: examTimeline,
          completed_tests: completedTests,
          is_subscribed: isSubscribed,
          testData: testPayload
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to generate official band diagnostic.");
      }

      const evalData: FullTestEvaluation = await response.json();
      setEvaluationResult(evalData);

      // Save to Firebase & Increment completed_tests
      try {
        await saveTestToFirebase({
          question: `${currentScenario.title} (Parts 1-3 Full Mock)`,
          part: 3,
          feedback: {
            scores: evalData.scores,
            fluencyAndCoherence: evalData.fluencyAndCoherence,
            lexicalResource: evalData.lexicalResource,
            grammaticalRange: evalData.grammaticalRange,
            pronunciation: evalData.pronunciation,
            overallBand: evalData.overallBand,
            motivationSentence: evalData.motivationSentence,
            coachingTrigger: evalData.coachingTrigger,
            quotaNotice: evalData.quotaNotice
          }
        });
      } catch (err: any) {
        console.warn("Test saved locally or triggered limit:", err.message);
      }

      // If student completed 3 tests and is not subscribed -> trigger paywall stage
      const newCount = completedTests + 1;
      if (newCount >= 3 && !isSubscribed) {
        setCurrentStage('PAYWALL');
      }

      onTestCompleted();

    } catch (err: any) {
      console.error("Evaluation error:", err);
      setEvaluationError(err.message || "Could not complete evaluation.");
    } finally {
      setIsEvaluating(false);
    }
  };

  // Launch Next Test
  const handleStartNextTest = () => {
    setScenarioIndex(prev => prev + 1);
    setPart1Answers([]);
    setPart1Index(0);
    setPart2Answer({ cueCard: currentScenario.part2CueCard, transcript: '' });
    setPart3Answers([]);
    setPart3Index(0);
    setActiveTranscript('');
    setEvaluationResult(null);
    setCurrentStage('TEST_PART1');
  };

  // Start text handler for replying "START"
  const handleStartInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (startInputText.trim().toUpperCase() === 'START') {
      setStartInputText('');
      if (completedTests >= 3 && !isSubscribed) {
        setShowPaymentModal(true);
      } else {
        handleStartNextTest();
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Status Bar with Phnom Penh Examiner Persona & Voice Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-2xl shadow-inner">
            👨‍🏫
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white font-sans">
                Senior Cambridge Examiner Marcus 🇰🇭
              </h2>
              <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-1.5 py-0.5 rounded border border-slate-700">
                Phnom Penh Center
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Official IELTS Rubric • Parts 1, 2, and 3 Simulation
            </p>
          </div>
        </div>

        {/* Examiner Audio & Stage Tracker */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExaminerVoiceEnabled(!examinerVoiceEnabled)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              examinerVoiceEnabled
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            <Volume2 className={`w-3.5 h-3.5 ${examinerVoiceEnabled ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span>Examiner Voice: {examinerVoiceEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {/* Quick Stage Indicator */}
          <div className="text-[11px] font-mono px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
            Stage: <span className="text-cyan-400 font-bold">{currentStage}</span>
          </div>
        </div>
      </div>

      {/* STAGE 1: ONBOARDING */}
      {currentStage === 'ONBOARDING' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl max-w-2xl mx-auto"
        >
          {/* Welcome Message from Spec */}
          <div className="space-y-4 mb-6">
            <div className="inline-flex items-center gap-2 bg-cyan-950/80 border border-cyan-800/80 text-cyan-300 text-xs font-mono font-bold px-3 py-1.5 rounded-full">
              <span>🇰🇭 Cambridge-Standard IELTS Diagnostic</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white font-sans tracking-tight">
              Welcome to the IELTS Speaking Practice Bot!
            </h3>

            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans space-y-2">
              <p>
                I conduct official Cambridge-standard Speaking mocks with instant band scoring and pronunciation breakdowns.
              </p>
              <p className="text-emerald-400 font-semibold">
                ✨ Your first 3 full tests are 100% free!
              </p>
              <p className="text-slate-400 text-xs pt-1 border-t border-slate-850">
                Before we begin Test 1, please tell me:
                <br />1. What should I call you?
                <br />2. What band score are you aiming for?
                <br />3. When is your official test date?
              </p>
            </div>
          </div>

          {/* Onboarding Diagnostic Form */}
          <form onSubmit={handleStartFromOnboarding} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                1. Candidate Name:
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={onboardName}
                  onChange={(e) => setOnboardName(e.target.value)}
                  placeholder="e.g. Dara Sophea, Alex, Piseth"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>2. Target Band Score:</span>
                <span className="text-cyan-400 font-mono font-bold text-sm">Band {onboardBand.toFixed(1)}</span>
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[5.5, 6.0, 6.5, 7.0, 7.5, 8.0].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setOnboardBand(b)}
                    className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                      onboardBand === b
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md font-black'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {b.toFixed(1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                3. Official Test Timeline & Date:
              </label>
              <div className="grid grid-cols-3 gap-2.5 mb-2.5">
                {(['Urgent', 'Moderate', 'Casual'] as ExamTimeline[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOnboardTimeline(t)}
                    className={`py-2.5 px-3 rounded-xl border text-center transition cursor-pointer ${
                      onboardTimeline === t
                        ? 'bg-slate-800 text-cyan-300 border-cyan-500 ring-1 ring-cyan-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{t}</div>
                    <div className="text-[10px] text-slate-400">
                      {t === 'Urgent' ? '<30 days' : t === 'Moderate' ? '1–3 months' : '>3 months'}
                    </div>
                  </button>
                ))}
              </div>

              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="date"
                  value={officialDateStr}
                  onChange={(e) => setOfficialDateStr(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition flex items-center justify-center gap-2 cursor-pointer mt-6"
            >
              <span>Begin Test 1 (Part 1: Familiar Topics)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      )}

      {/* STAGE 2: PART 1 (Familiar Topics - 3 questions) */}
      {currentStage === 'TEST_PART1' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Progress Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-cyan-400">
                Part 1: Familiar Topics
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {currentScenario.partsInfo.part1Category}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono ${
                    part1Index === i
                      ? 'bg-cyan-500 text-slate-950 ring-2 ring-cyan-400'
                      : i < part1Index
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  Q{i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Examiner Question Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-cyan-900/40 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold shrink-0 text-xl border border-cyan-500/30">
                👨‍🏫
              </div>
              <div className="flex-1 space-y-2">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  Examiner Question ({part1Index + 1} of 3)
                </span>
                <p className="text-lg sm:text-xl font-medium text-white leading-relaxed font-serif">
                  &ldquo;{currentScenario.part1Questions[part1Index]?.text}&rdquo;
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => speakExaminerQuestion(currentScenario.part1Questions[part1Index]?.text)}
                    className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-mono cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Repeat Question</span>
                  </button>
                  <span className="text-slate-600">•</span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Aim for 2–4 sentences with direct answer and supporting reason
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Speech / Transcript Input Area */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>Candidate Response:</span>
                {isRecording && (
                  <span className="inline-flex items-center gap-1.5 text-rose-400 font-mono text-xs animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    <span>Recording ({recordingSeconds}s)</span>
                  </span>
                )}
              </span>

              {/* Mic Toggle */}
              <button
                type="button"
                onClick={toggleRecording}
                disabled={!speechSupported}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-md ${
                  isRecording
                    ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isRecording ? 'Stop Speaking' : 'Start Speaking'}</span>
              </button>
            </div>

            <textarea
              rows={4}
              value={activeTranscript}
              onChange={(e) => setActiveTranscript(e.target.value)}
              placeholder="Speak using the microphone above, or type your answer here..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 leading-relaxed font-sans"
            />

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500 font-mono">
                {activeTranscript.split(/\s+/).filter(Boolean).length} words
              </span>
              <button
                type="button"
                onClick={handleAdvancePart1}
                className="py-3 px-6 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer"
              >
                <span>{part1Index < 2 ? 'Next Question' : 'Advance to Part 2 (Cue Card)'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* STAGE 2: PART 2 (Cue Card Long Turn) */}
      {currentStage === 'TEST_PART2' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-amber-400">
                Part 2: Individual Long Turn
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Official IELTS Cue Card
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-400">1 Min Prep • 2 Min Speak</span>
            </div>
          </div>

          {/* Cue Card Frame */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-mono font-black text-amber-400 uppercase tracking-widest">
                Candidate Task Card
              </span>
              <button
                type="button"
                onClick={() => speakExaminerQuestion(currentScenario.part2CueCard.title)}
                className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-mono cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Read Cue Card</span>
              </button>
            </div>

            <h4 className="text-lg sm:text-xl font-bold text-white font-serif leading-snug">
              {currentScenario.part2CueCard.title}
            </h4>

            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                You should say:
              </p>
              <ul className="space-y-2 text-sm text-slate-200">
                {currentScenario.part2CueCard.bulletPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0"></span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Prep & Speak Timers + Notepad */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* 1-Minute Prep Countdown & Notepad */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-slate-200">1-Minute Preparation</span>
                </div>
                <span className={`text-base font-black font-mono ${part2PrepTime <= 10 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`}>
                  0:{part2PrepTime < 10 ? `0${part2PrepTime}` : part2PrepTime}
                </span>
              </div>

              {!part2PrepActive && part2PrepTime === 60 ? (
                <button
                  type="button"
                  onClick={handleStartPrep}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs uppercase tracking-wider border border-slate-700 transition cursor-pointer"
                >
                  Start 1-Minute Prep Timer ⏱️
                </button>
              ) : null}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-semibold text-slate-400">
                    Scratchpad (Keywords / PPF notes):
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPart2Worksheet(true)}
                    className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Structure Worksheet PDF</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={part2Notes}
                  onChange={(e) => setPart2Notes(e.target.value)}
                  placeholder="Jot down keywords for bullet points, advanced idioms, past-present-future structure..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            {/* 2-Minute Speaking Countdown & Audio Recorder */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-slate-200">2-Minute Long Turn</span>
                  </div>
                  <span className={`text-base font-black font-mono ${part2SpeakTime <= 20 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {Math.floor(part2SpeakTime / 60)}:{(part2SpeakTime % 60) < 10 ? `0${part2SpeakTime % 60}` : part2SpeakTime % 60}
                  </span>
                </div>

                <div className="space-y-2">
                  {!part2SpeakActive ? (
                    <button
                      type="button"
                      onClick={handleStartPart2Speaking}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition cursor-pointer"
                    >
                      Begin 2-Minute Speech & Record 🎙️
                    </button>
                  ) : (
                    <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-center">
                      <span className="text-xs text-amber-300 font-semibold animate-pulse">
                        ● Speaking Time Active • Keep speaking continuously
                      </span>
                    </div>
                  )}

                  <textarea
                    rows={3}
                    value={activeTranscript}
                    onChange={(e) => setActiveTranscript(e.target.value)}
                    placeholder="Candidate speech transcript captured here..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 font-sans"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvancePart2}
                  className="py-3 px-5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer"
                >
                  <span>Finish Part 2 & Advance to Part 3</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* STAGE 2: PART 3 (Analytical Discussion - 2-3 questions) */}
      {currentStage === 'TEST_PART3' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-purple-400">
                Part 3: Two-Way Analytical Discussion
              </span>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {currentScenario.partsInfo.part3Category}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {currentScenario.part3Questions.map((_, i) => (
                <div
                  key={i}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono ${
                    part3Index === i
                      ? 'bg-purple-500 text-white ring-2 ring-purple-400'
                      : i < part3Index
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  Q{i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Examiner Part 3 Question */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-purple-900/40 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold shrink-0 text-xl border border-purple-500/30">
                👨‍🏫
              </div>
              <div className="flex-1 space-y-2">
                <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider">
                  Examiner Question ({part3Index + 1} of {currentScenario.part3Questions.length})
                </span>
                <p className="text-lg sm:text-xl font-medium text-white leading-relaxed font-serif">
                  &ldquo;{currentScenario.part3Questions[part3Index]?.text}&rdquo;
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => speakExaminerQuestion(currentScenario.part3Questions[part3Index]?.text)}
                    className="inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 font-mono cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Repeat Question</span>
                  </button>
                  <span className="text-slate-600">•</span>
                  <span className="text-[11px] text-amber-300 font-mono font-semibold">
                    ORE System: [O]pinion • [R]eason • [E]xample
                  </span>
                </div>
              </div>
            </div>

            {/* ORE Reminder Card */}
            <div className="mt-4 pt-4 border-t border-purple-900/30 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="bg-amber-950/30 border border-amber-500/20 rounded-xl p-2.5">
                <span className="text-amber-400 font-bold block mb-0.5">[O]pinion Stance</span>
                <span className="text-slate-300">"In my view..." / "Generally speaking, it's fair to say..."</span>
              </div>
              <div className="bg-sky-950/30 border border-sky-500/20 rounded-xl p-2.5">
                <span className="text-sky-400 font-bold block mb-0.5">[R]eason (Why)</span>
                <span className="text-slate-300">"This is primarily attributable to..." / "The underlying cause..."</span>
              </div>
              <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-2.5">
                <span className="text-emerald-400 font-bold block mb-0.5">[E]xample (Proof)</span>
                <span className="text-slate-300">"For instance, take the case of..." / "A prime example is..."</span>
              </div>
            </div>
          </div>

          {/* Transcript / Speech Area */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>Candidate Abstract Analysis:</span>
                {isRecording && (
                  <span className="inline-flex items-center gap-1.5 text-rose-400 font-mono text-xs animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    <span>Recording ({recordingSeconds}s)</span>
                  </span>
                )}
              </span>

              <button
                type="button"
                onClick={toggleRecording}
                disabled={!speechSupported}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-md ${
                  isRecording
                    ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                    : 'bg-purple-500 hover:bg-purple-400 text-white font-black'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isRecording ? 'Stop Speaking' : 'Start Speaking'}</span>
              </button>
            </div>

            <textarea
              rows={4}
              value={activeTranscript}
              onChange={(e) => setActiveTranscript(e.target.value)}
              placeholder="Express your perspective using academic discourse linkers and societal examples..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500 leading-relaxed font-sans"
            />

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500 font-mono">
                {activeTranscript.split(/\s+/).filter(Boolean).length} words
              </span>
              <button
                type="button"
                onClick={handleAdvancePart3}
                disabled={isEvaluating}
                className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider transition flex items-center gap-2 shadow-lg shadow-purple-500/25 cursor-pointer disabled:opacity-50"
              >
                {part3Index < currentScenario.part3Questions.length - 1 ? (
                  <>
                    <span>Next Part 3 Question</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Generate Official IELTS Band Evaluation 🎓</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* STAGE 3 & 4 & 5: EVALUATION, SCORING & PAYWALL */}
      {(currentStage === 'EVALUATION' || currentStage === 'PAYWALL') && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {isEvaluating ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4 shadow-xl">
              <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto" />
              <h3 className="text-xl font-bold text-white font-sans">
                Examiner Marcus is Synthesizing Your Full Test...
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Auditing Cambridge Band Descriptors across Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, and Pronunciation.
              </p>
            </div>
          ) : evaluationResult ? (
            <div className="space-y-6">
              
              {/* Overall Band Banner */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/60 border border-cyan-800/60 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Cambridge IELTS Diagnostic Assessment
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1 font-sans">
                      Estimated Band {evaluationResult.overallBand.toFixed(1)}
                    </h3>
                    <p className="text-xs sm:text-sm text-cyan-200/90 font-medium mt-2 leading-relaxed">
                      {evaluationResult.motivationSentence}
                    </p>
                  </div>

                  {/* Criteria Badge Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-center min-w-[70px]">
                      <span className="text-[9px] text-slate-400 font-mono block">FC</span>
                      <strong className="text-base font-mono text-cyan-400">{evaluationResult.scores.fluency.toFixed(1)}</strong>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-center min-w-[70px]">
                      <span className="text-[9px] text-slate-400 font-mono block">LR</span>
                      <strong className="text-base font-mono text-cyan-400">{evaluationResult.scores.lexical.toFixed(1)}</strong>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-center min-w-[70px]">
                      <span className="text-[9px] text-slate-400 font-mono block">GRA</span>
                      <strong className="text-base font-mono text-cyan-400">{evaluationResult.scores.grammar.toFixed(1)}</strong>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-center min-w-[70px]">
                      <span className="text-[9px] text-slate-400 font-mono block">PR</span>
                      <strong className="text-base font-mono text-cyan-400">{evaluationResult.scores.pronunciation.toFixed(1)}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Official 4 Criteria Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* 1. Fluency & Coherence */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Fluency & Coherence (FC)</span>
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                      Band {evaluationResult.fluencyAndCoherence.band.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Key Fix</span>
                    <p className="text-xs text-slate-200 leading-relaxed font-sans bg-slate-950 p-3 rounded-xl border border-slate-850">
                      {evaluationResult.fluencyAndCoherence.keyFix}
                    </p>
                  </div>
                </div>

                {/* 2. Lexical Resource */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Lexical Resource (LR)</span>
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      Band {evaluationResult.lexicalResource.band.toFixed(1)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Vocabulary Upgrades</span>
                    {evaluationResult.lexicalResource.replacements?.map((rep, idx) => (
                      <div key={idx} className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-xs space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 line-through text-[11px]">&ldquo;{rep.original}&rdquo;</span>
                          <span className="text-emerald-400 font-bold">&rarr; &ldquo;{rep.improved}&rdquo;</span>
                        </div>
                        <p className="text-[10px] text-slate-400">{rep.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Grammatical Range & Accuracy */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Grammatical Range & Accuracy (GRA)</span>
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                      Band {evaluationResult.grammaticalRange.band.toFixed(1)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">Direct Sentence Correction</span>
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-xs space-y-1.5">
                      <div className="text-rose-400/90 line-through text-[11px]">
                        &ldquo;{evaluationResult.grammaticalRange.sentenceCorrection?.original}&rdquo;
                      </div>
                      <div className="text-emerald-400 font-semibold">
                        &ldquo;{evaluationResult.grammaticalRange.sentenceCorrection?.corrected}&rdquo;
                      </div>
                      <p className="text-[10px] text-slate-400 pt-0.5">
                        {evaluationResult.grammaticalRange.sentenceCorrection?.explanation}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4. Pronunciation / Intonation */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                      <span>Pronunciation / Intonation (PR)</span>
                    </span>
                    <span className="text-xs font-mono font-bold text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                      Band {evaluationResult.pronunciation.band.toFixed(1)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Phonetic Rhythm & Stress Feedback</span>
                    <p className="text-xs text-slate-200 leading-relaxed font-sans bg-slate-950 p-3 rounded-xl border border-slate-850">
                      {evaluationResult.pronunciation.rhythmFeedback}
                    </p>
                  </div>
                </div>
              </div>

              {/* STAGE 5: PREMIUM 1-ON-1 COACHING TRIGGER CARD */}
              {(evaluationResult.coachingTrigger?.triggered || examTimeline === 'Urgent') && (
                <div className="bg-gradient-to-r from-amber-950/40 to-slate-900 border-2 border-amber-600/50 rounded-3xl p-6 sm:p-7 shadow-xl space-y-3">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 fill-amber-400" />
                    <span>Specialist Examiner Recommendation</span>
                  </div>

                  <p className="text-xs sm:text-sm text-amber-100 font-sans leading-relaxed">
                    💡 <em>Examiner Note:</em> Since your exam is coming up soon and you need to jump from Band {evaluationResult.overallBand.toFixed(1)} to {targetBand.toFixed(1)}, AI practice alone may not catch your subtle hesitation markers or pronunciation blind spots. 
                    <br />Our Senior Native IELTS Specialist conducts private 1-on-1 Band Acceleration sprints (online or at The Factory / BKK1 cafes in Phnom Penh).
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href="https://t.me/Ieltswizard"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Telegram: @Ieltswizard</span>
                        <ExternalLink className="w-3.5 h-3.5 ml-1" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setShowCoachingModal(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs uppercase tracking-wider border border-amber-500/40 transition cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Book Diagnostic Review</span>
                      </button>
                    </div>

                    <span className="text-[11px] text-amber-200/80 font-mono">
                      Fast-track slots available at BKK1 & The Factory
                    </span>
                  </div>
                </div>
              )}

              {/* STAGE 4: QUOTA & PAYWALL NOTICES */}
              {completedTests < 3 ? (
                /* Free Trial Completed < 3 */
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 text-center space-y-4 shadow-xl">
                  <p className="text-sm font-semibold text-slate-200 font-sans">
                    You have completed {completedTests} of 3 free practice tests. Ready for your next mock test? Reply &apos;START&apos; whenever you&apos;re ready!
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleStartNextTest}
                      className="py-3 px-8 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/20 transition cursor-pointer flex items-center gap-2"
                    >
                      <span>START Test {completedTests + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {/* Or Reply 'START' input */}
                    <form onSubmit={handleStartInputSubmit} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={startInputText}
                        onChange={(e) => setStartInputText(e.target.value)}
                        placeholder="Reply 'START'"
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono w-32"
                      />
                      <button
                        type="submit"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </div>
              ) : !isSubscribed ? (
                /* 3+ Tests Completed -> Open Beta Continues smoothly */
                <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🎉</span>
                      <span className="text-xs font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded">
                        Phnom Penh Open Access
                      </span>
                    </div>
                    <h4 className="text-lg sm:text-xl font-black text-white font-sans tracking-tight">
                      Congratulations on completing Test {completedTests}!
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                      Your current trajectory is Band <span className="text-cyan-400 font-bold">{evaluationResult.overallBand.toFixed(1)}</span>, aiming for Band <span className="text-cyan-400 font-bold">{targetBand.toFixed(1)}</span>. Full practice access is open for you to continue testing.
                    </p>
                  </div>

                  <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1 text-left text-xs">
                      <div className="font-bold text-slate-200">Keep sharpening your fluency & ORE Part 3 skills</div>
                      <p className="text-slate-400 text-[11px]">
                        Continue straight to your next Cambridge simulation.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        upgradeToPremium().catch(() => {});
                        handleStartNextTest();
                      }}
                      className="w-full sm:w-auto py-3.5 px-8 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <span>START Test {completedTests + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Subscribed Student */
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-emerald-400 font-mono text-xs font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>10-Test Monthly Pass Active</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Test #{completedTests} completed. Continue daily mocks to guarantee Band {targetBand.toFixed(1)} on your official exam date!
                  </p>
                  <button
                    type="button"
                    onClick={handleStartNextTest}
                    className="py-3 px-8 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/20 transition cursor-pointer"
                  >
                    Start Test #{completedTests + 1}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="text-xs text-slate-300">
                {evaluationError || "Click below to review or restart diagnostic assessment."}
              </p>
              <button
                type="button"
                onClick={handleStartNextTest}
                className="py-2.5 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Restart Test 1
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* KHQR / ABA Pay & Stripe Checkout Modal */}
      <KhqrPaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onPaymentSuccess={() => {
          // Handled inside modal, can launch test
        }}
      />

      {/* 1-on-1 Coaching Diagnostic Review Lead Capture Modal */}
      <CoachingBookingModal
        isOpen={showCoachingModal}
        onClose={() => setShowCoachingModal(false)}
        currentBand={evaluationResult?.overallBand}
      />

      {/* Part 2 Structure Worksheet & PDF Modal */}
      <Part2WorksheetModal
        isOpen={showPart2Worksheet}
        onClose={() => setShowPart2Worksheet(false)}
        initialTopicTitle={currentScenario.part2CueCard.title}
        initialBullets={currentScenario.part2CueCard.bulletPoints}
        onApplyNotesToScratchpad={(notes) => setPart2Notes(notes)}
      />
    </div>
  );
}
