import React, { useState, useEffect, useRef } from 'react';
import { 
  ORE_SAMPLE_QUESTIONS, 
  ORE_MARKER_CATEGORIES, 
  OreQuestionItem 
} from '../data/oreSystemData';
import { 
  Sparkles, BookOpen, Volume2, VolumeX, Mic, MicOff, Send, RotateCcw, 
  CheckCircle2, ArrowRight, Lightbulb, ChevronRight, Award, Copy, Check,
  Search, Filter, ExternalLink, HelpCircle, AlertCircle, Play, Pause, Bookmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

interface OreGradingResult {
  scores: {
    opinionBand: number;
    reasonBand: number;
    exampleBand: number;
    overallBand: number;
  };
  opinionBreakdown: {
    detectedText: string;
    status: 'Needs Stance' | 'Adequate' | 'Band 8+ Nuanced';
    critique: string;
    band8Rewrite: string;
  };
  reasonBreakdown: {
    detectedText: string;
    status: 'Superficial' | 'Reasonable' | 'Academic & Societal';
    critique: string;
    recommendedConnectors: string[];
  };
  exampleBreakdown: {
    detectedText: string;
    status: 'Missing/Weak' | 'Personal Story' | 'Tangible Real-World Anchor';
    critique: string;
    recommendedIllustration: string;
  };
  keyCollocations: Array<{
    term: string;
    definition: string;
  }>;
  examinerFeedback: string;
  modelOreAnswer: string;
}

export default function OreSystemMaster() {
  const { studentProfile } = useAuth();
  const targetBand = studentProfile?.target_band || 7.0;

  // Active view: 'lab' | 'bank' | 'formula'
  const [activeTab, setActiveTab] = useState<'lab' | 'bank' | 'formula'>('lab');

  // Selected question in drill lab
  const [selectedQuestionId, setSelectedQuestionId] = useState<number>(1);
  const selectedQuestion: OreQuestionItem = 
    ORE_SAMPLE_QUESTIONS.find(q => q.id === selectedQuestionId) || ORE_SAMPLE_QUESTIONS[0];

  // Bank filters
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Mode in drill lab: 'continuous' | 'guided'
  const [drillMode, setDrillMode] = useState<'continuous' | 'guided'>('continuous');

  // Candidate input
  const [continuousAnswer, setContinuousAnswer] = useState<string>('');
  const [guidedOpinion, setGuidedOpinion] = useState<string>('');
  const [guidedReason, setGuidedReason] = useState<string>('');
  const [guidedExample, setGuidedExample] = useState<string>('');

  // Recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingTarget, setRecordingTarget] = useState<'continuous' | 'opinion' | 'reason' | 'example'>('continuous');
  const recognitionRef = useRef<any>(null);

  // Audio TTS playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [activeAudioSegment, setActiveAudioSegment] = useState<'all' | 'O' | 'R' | 'E' | null>(null);

  // AI Evaluation state
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [gradingResult, setGradingResult] = useState<OreGradingResult | null>(null);
  const [gradingError, setGradingError] = useState<string | null>(null);

  // UI state
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }

        if (recordingTarget === 'continuous') {
          setContinuousAnswer(prev => prev ? `${prev} ${transcript}` : transcript);
        } else if (recordingTarget === 'opinion') {
          setGuidedOpinion(prev => prev ? `${prev} ${transcript}` : transcript);
        } else if (recordingTarget === 'reason') {
          setGuidedReason(prev => prev ? `${prev} ${transcript}` : transcript);
        } else if (recordingTarget === 'example') {
          setGuidedExample(prev => prev ? `${prev} ${transcript}` : transcript);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [recordingTarget]);

  const toggleRecording = (target: 'continuous' | 'opinion' | 'reason' | 'example') => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please type your response.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setRecordingTarget(target);
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start recognition:', err);
      }
    }
  };

  // Text to speech for Model Answers
  const playModelAudio = (text: string, segment: 'all' | 'O' | 'R' | 'E' = 'all') => {
    if (!('speechSynthesis' in window)) {
      alert('Audio playback is not supported in this browser.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      setActiveAudioSegment(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    // Look for British or clean English voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.includes('GB') || v.name.includes('UK') || v.name.includes('British')) ||
                           voices.find(v => v.lang.startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setActiveAudioSegment(segment);
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setActiveAudioSegment(null);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setActiveAudioSegment(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      setActiveAudioSegment(null);
    }
  };

  // Copy helper
  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Submit response for ORE grading
  const handleGradeOre = async () => {
    const combinedTranscript = drillMode === 'continuous'
      ? continuousAnswer.trim()
      : `Opinion: ${guidedOpinion.trim()} Reason: ${guidedReason.trim()} Example: ${guidedExample.trim()}`;

    if (!combinedTranscript || combinedTranscript.length < 15) {
      setGradingError('Please speak or write an answer (at least 15 characters) before evaluating.');
      return;
    }

    setIsGrading(true);
    setGradingError(null);
    setGradingResult(null);

    try {
      const payload: any = {
        question: selectedQuestion.question,
        topic: selectedQuestion.topic,
        targetBand: targetBand,
        transcript: combinedTranscript
      };

      if (drillMode === 'guided') {
        payload.structuredInput = {
          opinion: guidedOpinion.trim(),
          reason: guidedReason.trim(),
          example: guidedExample.trim()
        };
      }

      const res = await fetch('/api/grade-ore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${res.status}`);
      }

      const data: OreGradingResult = await res.json();
      setGradingResult(data);
    } catch (err: any) {
      console.error('ORE evaluation failure:', err);
      setGradingError(err.message || 'Failed to grade your response. Please check your connection or API key.');
    } finally {
      setIsGrading(false);
    }
  };

  // Filter questions for Bank
  const filteredQuestions = ORE_SAMPLE_QUESTIONS.filter(q => {
    const matchesCategory = selectedCategory === 'All' || q.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.fullAnswer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['All', 'Family & Education', 'Health & Lifestyle', 'Economy & Work', 'Media & Culture', 'Environment & Tech', 'Society & Leadership'];

  return (
    <div className="space-y-8 py-4">
      {/* Hero Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 p-6 sm:p-8 text-white shadow-2xl"
      >
        <div className="absolute right-0 top-0 -mr-12 -mt-12 w-64 h-64 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 bg-indigo-500/20 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-semibold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              EXCLUSIVE CURRICULUM
            </span>
            <span className="bg-amber-500/20 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-semibold text-amber-300">
              IELTS Part 3 Speaking
            </span>
            <span className="bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1 rounded-full text-xs font-semibold">
              Band 7.5 - 9.0 Benchmark
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            The Phnom Penh <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-sky-400 to-emerald-400">ORE System</span> 🇰🇭
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
            Part 3 questions demand abstract analytical reasoning. Without structure, candidates wander, repeat themselves, or provide simplistic yes/no answers. Our proprietary <strong>ORE Formula (Opinion, Reason, Example)</strong> gives you the precise mental skeleton to deliver confident, high-band academic answers every single time.
          </p>

          {/* O-R-E Pill Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 font-extrabold flex items-center justify-center text-xs">
                  O
                </span>
                <span className="font-bold text-amber-300 text-xs sm:text-sm">Opinion</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                Nuanced stance with high-register markers. Avoid simplistic binary answers.
              </p>
            </div>

            <div className="bg-sky-950/30 border border-sky-500/30 rounded-2xl p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 font-extrabold flex items-center justify-center text-xs">
                  R
                </span>
                <span className="font-bold text-sky-300 text-xs sm:text-sm">Reason</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                Societal, causal, or economic mechanism explaining the "why".
              </p>
            </div>

            <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center text-xs">
                  E
                </span>
                <span className="font-bold text-emerald-300 text-xs sm:text-sm">Example</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                Tangible proof: historical figure, concrete case study, or relatable benchmark.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Module Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 gap-2 flex-wrap">
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('lab')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'lab'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Interactive ORE Drill Lab</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'bank'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>20 Official Model Answers</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('formula')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              activeTab === 'formula'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>ORE Formula & Starters</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          Target Diagnostic Goal: <span className="text-amber-400 font-bold">Band {targetBand.toFixed(1)}</span>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE DRILL LAB */}
      {activeTab === 'lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Question Selector & Meta (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">
                  Select Question to Drill
                </span>
                <span className="text-[11px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                  Question #{selectedQuestion.id} of 20
                </span>
              </div>

              <div className="relative mb-3">
                <select
                  value={selectedQuestionId}
                  onChange={(e) => {
                    setSelectedQuestionId(Number(e.target.value));
                    setGradingResult(null);
                    setGradingError(null);
                    setShowModelAnswer(false);
                    stopAudio();
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white appearance-none focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {ORE_SAMPLE_QUESTIONS.map(q => (
                    <option key={q.id} value={q.id}>
                      Q{q.id}: {q.question.length > 45 ? `${q.question.slice(0, 45)}...` : q.question}
                    </option>
                  ))}
                </select>
                <ChevronRight className="w-4 h-4 text-slate-400 absolute right-3 top-3 rotate-90 pointer-events-none" />
              </div>

              {/* Active Question Spotlight */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded">
                    {selectedQuestion.category}
                  </span>
                  <span className="text-[10px] text-slate-400">{selectedQuestion.topic}</span>
                </div>

                <p className="font-bold text-slate-100 text-sm leading-snug">
                  "{selectedQuestion.question}"
                </p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer(!showModelAnswer)}
                    className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{showModelAnswer ? 'Hide Benchmark' : 'Reveal Benchmark ORE'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => playModelAudio(selectedQuestion.fullAnswer, 'all')}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1 transition ${
                      isPlayingAudio
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isPlayingAudio ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Listen Band 9</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Model Answer Preview if toggled */}
              <AnimatePresence>
                {showModelAnswer && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-slate-800 space-y-3 overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">Official ORE Model</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedQuestion.fullAnswer, selectedQuestion.id)}
                        className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedId === selectedQuestion.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId === selectedQuestion.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                        <span className="font-extrabold text-amber-400 text-[10px] uppercase block mb-1">
                          [O] Opinion:
                        </span>
                        <p className="text-slate-200 leading-relaxed">{selectedQuestion.opinion}</p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30">
                        <span className="font-extrabold text-sky-400 text-[10px] uppercase block mb-1">
                          [R] Reason:
                        </span>
                        <p className="text-slate-200 leading-relaxed">{selectedQuestion.reason}</p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                        <span className="font-extrabold text-emerald-400 text-[10px] uppercase block mb-1">
                          [E] Example:
                        </span>
                        <p className="text-slate-200 leading-relaxed">{selectedQuestion.example}</p>
                      </div>
                    </div>

                    <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                      <strong className="text-amber-300">Examiner Insight:</strong> {selectedQuestion.examinerInsight}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Vocabulary Tags */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 block mb-3">
                Key C1/C2 Collocations for this Question
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedQuestion.keyVocabulary.map((vocab, i) => (
                  <span 
                    key={i}
                    className="bg-slate-950 border border-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-lg font-medium"
                  >
                    {vocab}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Practice & Evaluation Studio (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="font-sans text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    ORE Practice Studio
                  </h3>
                  <p className="text-xs text-slate-400">
                    Deliver your answer. Our AI will analyze your Opinion, Reason, and Example structure.
                  </p>
                </div>

                {/* Input Mode Selector */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setDrillMode('continuous')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      drillMode === 'continuous'
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Continuous Speech
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrillMode('guided')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      drillMode === 'guided'
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Guided [O] - [R] - [E]
                  </button>
                </div>
              </div>

              {/* Mode 1: Continuous Speech Area */}
              {drillMode === 'continuous' ? (
                <div className="space-y-3">
                  <div className="relative">
                    <textarea
                      value={continuousAnswer}
                      onChange={(e) => setContinuousAnswer(e.target.value)}
                      placeholder="Speak or type your Part 3 response here. Remember to state your Opinion, explain the Reason, and provide a concrete Example..."
                      rows={6}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition leading-relaxed resize-none"
                    />

                    {/* Speech Record Button */}
                    <div className="absolute right-3 bottom-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleRecording('continuous')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          isRecording && recordingTarget === 'continuous'
                            ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/40'
                            : 'bg-indigo-600/80 hover:bg-indigo-600 text-white'
                        }`}
                      >
                        {isRecording && recordingTarget === 'continuous' ? (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            <span>Listening...</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            <span>Speech-to-Text</span>
                          </>
                        )}
                      </button>

                      {continuousAnswer && (
                        <button
                          type="button"
                          onClick={() => setContinuousAnswer('')}
                          className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                          title="Clear input"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span>
                      Length: <strong className="text-slate-200">{continuousAnswer.trim().split(/\s+/).filter(Boolean).length}</strong> words
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Recommended: 60 - 90 words for a complete Part 3 response
                    </span>
                  </div>
                </div>
              ) : (
                /* Mode 2: Guided O-R-E 3-Box Builder */
                <div className="space-y-4">
                  {/* Opinion Box */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-amber-500/20 flex items-center justify-center text-[10px]">O</span>
                        1. Your Opinion (Clear, nuanced stance)
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleRecording('opinion')}
                        className={`text-[11px] px-2 py-0.5 rounded flex items-center gap-1 ${
                          isRecording && recordingTarget === 'opinion'
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'text-indigo-400 hover:text-indigo-300'
                        }`}
                      >
                        <Mic className="w-3 h-3" />
                        <span>{isRecording && recordingTarget === 'opinion' ? 'Recording' : 'Dictate'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={guidedOpinion}
                      onChange={(e) => setGuidedOpinion(e.target.value)}
                      placeholder="e.g. In my opinion, the leading role is not fixed and can vary depending on..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>

                  {/* Reason Box */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-sky-400 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-sky-500/20 flex items-center justify-center text-[10px]">R</span>
                        2. Your Reason (Societal or causal explanation)
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleRecording('reason')}
                        className={`text-[11px] px-2 py-0.5 rounded flex items-center gap-1 ${
                          isRecording && recordingTarget === 'reason'
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'text-indigo-400 hover:text-indigo-300'
                        }`}
                      >
                        <Mic className="w-3 h-3" />
                        <span>{isRecording && recordingTarget === 'reason' ? 'Recording' : 'Dictate'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={guidedReason}
                      onChange={(e) => setGuidedReason(e.target.value)}
                      placeholder="e.g. This is because modern societies are moving away from traditional gender roles..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 transition"
                    />
                  </div>

                  {/* Example Box */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-emerald-500/20 flex items-center justify-center text-[10px]">E</span>
                        3. Your Example (Tangible benchmark or real case)
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleRecording('example')}
                        className={`text-[11px] px-2 py-0.5 rounded flex items-center gap-1 ${
                          isRecording && recordingTarget === 'example'
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'text-indigo-400 hover:text-indigo-300'
                        }`}
                      >
                        <Mic className="w-3 h-3" />
                        <span>{isRecording && recordingTarget === 'example' ? 'Recording' : 'Dictate'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={guidedExample}
                      onChange={(e) => setGuidedExample(e.target.value)}
                      placeholder="e.g. For instance, in many urban households, both parents divide household management..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    // Pre-fill student with starters for quick inspiration
                    if (drillMode === 'continuous') {
                      setContinuousAnswer(`Generally speaking, I think it's fair to say that ${selectedQuestion.question.toLowerCase().replace('?', '')}. This can be primarily attributed to changing societal factors. For instance, in modern urban environments like Phnom Penh, we see evidence of this every day.`);
                    } else {
                      setGuidedOpinion(`In my view, ...`);
                      setGuidedReason(`This is primarily attributable to ...`);
                      setGuidedExample(`For instance, take the case of ...`);
                    }
                  }}
                  className="text-xs text-slate-400 hover:text-indigo-300 font-semibold"
                >
                  ⚡ Insert Starter Blueprint
                </button>

                <button
                  type="button"
                  onClick={handleGradeOre}
                  disabled={isGrading}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm shadow-xl transition cursor-pointer ${
                    isGrading
                      ? 'bg-indigo-700/50 text-indigo-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 via-indigo-600 to-emerald-500 hover:opacity-95 text-white shadow-indigo-600/30'
                  }`}
                >
                  {isGrading ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>Examiner Evaluating ORE...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Evaluate with ORE Examiner</span>
                    </>
                  )}
                </button>
              </div>

              {/* Error Notice */}
              {gradingError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{gradingError}</span>
                </div>
              )}
            </div>

            {/* AI Grading Results Card */}
            <AnimatePresence>
              {gradingResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6"
                >
                  {/* Band Score Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded">
                        Cambridge Diagnostic Assessment
                      </span>
                      <h4 className="font-sans text-xl font-extrabold text-white mt-1">
                        Part 3 ORE Band Diagnostic
                      </h4>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400 block uppercase">Overall Part 3</span>
                        <span className="text-2xl font-black text-amber-400">
                          Band {gradingResult.scores.overallBand.toFixed(1)}
                        </span>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center font-extrabold text-white text-lg shadow-lg">
                        {gradingResult.scores.overallBand >= 7.5 ? '🏆' : '🎯'}
                      </div>
                    </div>
                  </div>

                  {/* Individual Scores (O - R - E) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-amber-400">[O] Opinion</span>
                        <span className="font-extrabold text-white text-sm">
                          Band {gradingResult.scores.opinionBand.toFixed(1)}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                        {gradingResult.opinionBreakdown.status}
                      </span>
                    </div>

                    <div className="bg-sky-950/20 border border-sky-500/30 rounded-2xl p-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-sky-400">[R] Reason</span>
                        <span className="font-extrabold text-white text-sm">
                          Band {gradingResult.scores.reasonBand.toFixed(1)}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20 font-medium">
                        {gradingResult.reasonBreakdown.status}
                      </span>
                    </div>

                    <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-emerald-400">[E] Example</span>
                        <span className="font-extrabold text-white text-sm">
                          Band {gradingResult.scores.exampleBand.toFixed(1)}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                        {gradingResult.exampleBreakdown.status}
                      </span>
                    </div>
                  </div>

                  {/* Deep Breakdown of O, R, E */}
                  <div className="space-y-4">
                    {/* Opinion Critique */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Opinion Analysis
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {gradingResult.opinionBreakdown.critique}
                      </p>
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                        <span className="font-extrabold text-amber-400 text-[10px] uppercase block mb-0.5">
                          Band 8.5+ Stance Rewrite:
                        </span>
                        <p className="text-slate-100 font-medium">"{gradingResult.opinionBreakdown.band8Rewrite}"</p>
                      </div>
                    </div>

                    {/* Reason Critique */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Reason & Societal Depth
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {gradingResult.reasonBreakdown.critique}
                      </p>
                      {gradingResult.reasonBreakdown.recommendedConnectors?.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          <span className="text-[11px] text-slate-400">Upgrade with:</span>
                          {gradingResult.reasonBreakdown.recommendedConnectors.map((c, i) => (
                            <span key={i} className="text-[11px] bg-sky-950 border border-sky-500/30 text-sky-300 px-2 py-0.5 rounded font-mono">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Example Critique */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Example & Illustration
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {gradingResult.exampleBreakdown.critique}
                      </p>
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                        <span className="font-extrabold text-emerald-400 text-[10px] uppercase block mb-0.5">
                          Recommended Tangible Anchor:
                        </span>
                        <p className="text-slate-100 font-medium">"{gradingResult.exampleBreakdown.recommendedIllustration}"</p>
                      </div>
                    </div>
                  </div>

                  {/* Examiner Overall Feedback */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 to-slate-950 border border-indigo-500/30 space-y-2">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-400" />
                      Phnom Penh Examiner Evaluation Note
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {gradingResult.examinerFeedback}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* TAB 2: COMPLETE 20 OFFICIAL MODEL ANSWERS */}
      {activeTab === 'bank' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions, topics, or sample vocabulary (e.g. Steve Jobs, nutrition, diet)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <span className="text-xs text-slate-400 font-medium shrink-0 self-center">
                Showing <strong className="text-white">{filteredQuestions.length}</strong> of 20 benchmark questions
              </span>
            </div>

            {/* Category Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 gap-6">
            {filteredQuestions.map(q => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 hover:border-slate-700 transition"
              >
                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center">
                        #{q.id}
                      </span>
                      <span className="text-xs font-mono uppercase bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700">
                        {q.category}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{q.topic}</span>
                    </div>
                    <h3 className="font-sans text-base sm:text-lg font-bold text-white pt-1">
                      {q.question}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedQuestionId(q.id);
                        setActiveTab('lab');
                        window.scrollTo({ top: 200, behavior: 'smooth' });
                      }}
                      className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-xl shadow transition flex items-center gap-1.5"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>Drill This</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => playModelAudio(q.fullAnswer, 'all')}
                      className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
                      title="Listen to Band 9 Audio"
                    >
                      <Volume2 className="w-4 h-4 text-indigo-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(q.fullAnswer, q.id)}
                      className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
                      title="Copy Answer"
                    >
                      {copiedId === q.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Structured O-R-E Breakdown Blocks */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Opinion Block */}
                  <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                          <span className="w-4 h-4 rounded bg-amber-500/30 text-amber-300 flex items-center justify-center text-[10px]">O</span>
                          Opinion
                        </span>
                        <button
                          type="button"
                          onClick={() => playModelAudio(q.opinion, 'O')}
                          className="text-[10px] text-amber-400/80 hover:text-amber-300 flex items-center gap-0.5"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed font-normal">
                        "{q.opinion}"
                      </p>
                    </div>
                  </div>

                  {/* Reason Block */}
                  <div className="bg-sky-950/20 border border-sky-500/30 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-sky-400 uppercase tracking-wider flex items-center gap-1">
                          <span className="w-4 h-4 rounded bg-sky-500/30 text-sky-300 flex items-center justify-center text-[10px]">R</span>
                          Reason
                        </span>
                        <button
                          type="button"
                          onClick={() => playModelAudio(q.reason, 'R')}
                          className="text-[10px] text-sky-400/80 hover:text-sky-300 flex items-center gap-0.5"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed font-normal">
                        "{q.reason}"
                      </p>
                    </div>
                  </div>

                  {/* Example Block */}
                  <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                          <span className="w-4 h-4 rounded bg-emerald-500/30 text-emerald-300 flex items-center justify-center text-[10px]">E</span>
                          Example
                        </span>
                        <button
                          type="button"
                          onClick={() => playModelAudio(q.example, 'E')}
                          className="text-[10px] text-emerald-400/80 hover:text-emerald-300 flex items-center gap-0.5"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed font-normal">
                        "{q.example}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Meta: Vocabulary & Examiner Insight */}
                <div className="bg-slate-950 rounded-2xl p-3.5 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-slate-400">Lexical Assets:</span>
                    {q.keyVocabulary.map((v, i) => (
                      <span key={i} className="bg-slate-900 border border-slate-800 text-slate-300 text-[11px] px-2 py-0.5 rounded font-mono">
                        {v}
                      </span>
                    ))}
                  </div>

                  <div className="text-[11px] text-amber-300/90 font-medium">
                    💡 <span className="text-slate-400">Examiner:</span> {q.examinerInsight}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORE FORMULA BLUEPRINT & SENTENCE STARTERS */}
      {activeTab === 'formula' && (
        <div className="space-y-8">
          {/* Pedagogical Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ORE_MARKER_CATEGORIES.map((cat, idx) => (
              <motion.div
                key={cat.letter}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`bg-slate-900 border ${cat.borderCol} rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center ${cat.badgeBg}`}>
                      {cat.letter}
                    </span>
                    <span className="text-xs font-bold text-slate-400">{cat.meaning}</span>
                  </div>

                  <h3 className={`text-xl font-black mb-2 ${cat.color}`}>{cat.title}</h3>
                  <p className="text-slate-300 text-xs leading-relaxed mb-4">{cat.description}</p>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                      High-Band Discourse Starters:
                    </span>
                    <div className="space-y-1.5">
                      {cat.starters.map((starter, sIdx) => (
                        <div 
                          key={sIdx}
                          className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-medium hover:border-slate-700 transition"
                        >
                          "{starter}"
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400">
                  <strong className={cat.color}>Coaching Rule:</strong> {cat.coachingTip}
                </div>
              </motion.div>
            ))}
          </div>

          {/* ORE vs Common Pitfalls Comparison Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="font-sans text-xl font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              Why Candidates Plateau at Band 6.0 vs Band 8.5 with ORE
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="py-3 px-4">Evaluation Dimension</th>
                    <th className="py-3 px-4 text-rose-400">Typical Band 5.5 - 6.0 Answer</th>
                    <th className="py-3 px-4 text-emerald-400">Phnom Penh ORE System (Band 7.5 - 9.0)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  <tr>
                    <td className="py-3 px-4 font-bold text-white">Stance (Opinion)</td>
                    <td className="py-3 px-4 text-slate-400">
                      "Yes, I think so because it is very good." (Curt, simplistic, binary)
                    </td>
                    <td className="py-3 px-4 text-emerald-300 font-medium">
                      "That's a nuanced question; while I concede that ..., I would argue that ..." (Analytical, recognizes trade-offs)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-white">Elaboration (Reason)</td>
                    <td className="py-3 px-4 text-slate-400">
                      Repeats the question verbatim with "because I like it" or circular logic.
                    </td>
                    <td className="py-3 px-4 text-emerald-300 font-medium">
                      Addresses macroeconomic, cultural, or psychological causality with linkers like "attributable to", "coupled with".
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-white">Evidence (Example)</td>
                    <td className="py-3 px-4 text-slate-400">
                      Trails off into silence or tells an irrelevant 5-minute personal story about high school.
                    </td>
                    <td className="py-3 px-4 text-emerald-300 font-medium">
                      Anchors with a punchy, tangible benchmark (e.g. Steve Jobs calligraphy, Nelson Mandela, corporate trends, or urban Phnom Penh realities).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-white">Fluency & Coherence</td>
                    <td className="py-3 px-4 text-slate-400">
                      Long silent pauses searching for ideas; disjointed short sentences.
                    </td>
                    <td className="py-3 px-4 text-emerald-300 font-medium">
                      Continuous rhythmic flow because the student has a pre-conditioned 3-step mental blueprint.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
