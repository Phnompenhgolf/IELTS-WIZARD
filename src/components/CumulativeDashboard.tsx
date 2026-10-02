import React, { useState } from 'react';
import { CumulativeStats } from '../types';
import { Award, RotateCcw, Calendar, CheckCircle2, AlertTriangle, FileText, HelpCircle, ChevronDown, ChevronUp, Sparkles, Target, BookOpen, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

interface CumulativeDashboardProps {
  stats: CumulativeStats;
  historyLogs: Array<{
    id: string;
    timestamp: number;
    question: string;
    part: number;
    feedback: any;
  }>;
  onReset: () => void;
}

export default function CumulativeDashboard({ stats, historyLogs, onReset }: CumulativeDashboardProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const { userName, targetBand, examTimeline, completedTests, isSubscribed } = useAuth();

  const toggleLog = (id: string) => {
    setExpandedLogId(prev => (prev === id ? null : id));
  };

  const roundedOverall = (stats.avgOverall % 1 === 0) 
    ? `${stats.avgOverall}.0` 
    : stats.avgOverall.toFixed(1);

  // Band descriptor helper
  const getBandDescriptor = (band: number): { title: string; color: string; desc: string } => {
    if (band >= 8.5) return { title: "Expert User (Band 8.5–9.0)", color: "text-emerald-300 bg-emerald-950/20 border border-emerald-500/20", desc: "You have fully operational command of the spoken medium. Your vocabulary and grammatical flexibility flow automatically." };
    if (band >= 7.5) return { title: "Very Good User (Band 7.5–8.0)", color: "text-cyan-300 bg-cyan-950/20 border border-cyan-500/20", desc: "You express yourself with precise collocations and occasional minor slips. Highly cohesive structures are evident." };
    if (band >= 6.5) return { title: "Competent User (Band 6.5–7.0)", color: "text-amber-300 bg-amber-950/20 border border-amber-500/20", desc: "You maintain a steady stream of speech with adequate vocabulary, though some grammatical inconsistencies can persist under strain." };
    if (band >= 5.5) return { title: "Modest User (Band 5.5–6.0)", color: "text-orange-300 bg-orange-950/20 border border-orange-500/20", desc: "You possess partial command of speech. Filled pauses and repeating vocabulary are noticeable, limiting continuous flow." };
    return { title: "Developing User (Band <5.5)", color: "text-rose-300 bg-rose-950/20 border border-rose-500/20", desc: "Your speech displays frequent breaks and pauses; grammar structures are primitive and require substantial reinforcement." };
  };

  const descriptor = getBandDescriptor(stats.avgOverall);

  return (
    <div className="space-y-8 py-2">
      {/* Student Diagnostic Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xl font-black text-cyan-300 font-mono">
            {userName ? userName.charAt(0).toUpperCase() : 'S'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white font-sans">
                {userName}&apos;s Diagnostic Portfolio
              </h2>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 font-mono font-bold px-2 py-0.5 rounded border border-cyan-800">
                🎯 Target Band {targetBand.toFixed(1)}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Timeline: <span className="text-slate-300 font-semibold">{examTimeline}</span> • Completed Tests: <span className="text-cyan-400 font-bold">{completedTests}</span> • Tier: <span className={isSubscribed ? 'text-emerald-400 font-bold' : 'text-slate-300'}>{isSubscribed ? '10-Test Monthly Pass' : `${Math.min(completedTests, 3)}/3 Free Trial`}</span>
            </p>
          </div>
        </div>

        {/* Target Gap Benchmark */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-right shrink-0">
          <span className="text-[10px] text-slate-400 font-mono uppercase block">Target Gap</span>
          <span className={`text-sm font-bold font-mono ${stats.avgOverall >= targetBand ? 'text-emerald-400' : 'text-amber-400'}`}>
            {stats.totalTests === 0 ? 'Diagnostic Pending' : stats.avgOverall >= targetBand ? 'Target Achieved! 🎉' : `${(targetBand - stats.avgOverall).toFixed(1)} Band to Target`}
          </span>
        </div>
      </div>

      {/* Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main predicted band ring */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between items-center text-center lg:col-span-1"
        >
          <div className="w-full text-left mb-2">
            <h3 className="font-sans font-bold text-slate-100 text-base">Current Average Band</h3>
            <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Cambridge criteria weighting</p>
          </div>

          <div className="relative flex items-center justify-center my-4">
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-slate-800"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-cyan-500 transition-all duration-1000 ease-out"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="402"
                strokeDashoffset={402 - (402 * (stats.avgOverall || 0)) / 9}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="font-sans block text-4xl font-extrabold text-white">
                {stats.totalTests > 0 ? roundedOverall : "N/A"}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Band Rating</span>
            </div>
          </div>

          {stats.totalTests > 0 ? (
            <div className={`p-3.5 rounded-xl text-xs leading-normal mt-1 w-full text-left ${descriptor.color}`}>
              <strong className="font-semibold block mb-0.5 text-slate-100">{descriptor.title}</strong>
              {descriptor.desc}
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 mt-1">
              Complete your first speaking mock to compute Cambridge band metrics!
            </div>
          )}
        </motion.div>

        {/* Criteria breakdown bars */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between lg:col-span-2"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-sans font-bold text-slate-100 text-base">Core Assessment Criteria Breakdown</h3>
                <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">The 4 official Cambridge IELTS Pillars</p>
              </div>
              <div className="bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] font-mono text-cyan-400">
                {stats.totalTests} Mocks Evaluated
              </div>
            </div>

            <div className="space-y-4">
              {/* Fluency & Coherence */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Fluency & Coherence (FC)</span>
                  <span className="font-mono text-cyan-400 font-bold">{stats.avgFluency.toFixed(1)} / 9.0</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-850">
                  <div className="bg-cyan-500 h-full rounded-full transition-all duration-800" style={{ width: `${(stats.avgFluency / 9) * 100}%` }}></div>
                </div>
              </div>

              {/* Lexical Resource */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Lexical Resource (LR)</span>
                  <span className="font-mono text-emerald-400 font-bold">{stats.avgLexical.toFixed(1)} / 9.0</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-850">
                  <div className="bg-emerald-500 h-full rounded-full transition-all duration-800" style={{ width: `${(stats.avgLexical / 9) * 100}%` }}></div>
                </div>
              </div>

              {/* Grammatical Range & Accuracy */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Grammatical Range & Accuracy (GRA)</span>
                  <span className="font-mono text-amber-400 font-bold">{stats.avgGrammar.toFixed(1)} / 9.0</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-850">
                  <div className="bg-amber-500 h-full rounded-full transition-all duration-800" style={{ width: `${(stats.avgGrammar / 9) * 100}%` }}></div>
                </div>
              </div>

              {/* Pronunciation */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Pronunciation / Intonation (PR)</span>
                  <span className="font-mono text-purple-400 font-bold">{stats.avgPronunciation.toFixed(1)} / 9.0</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-850">
                  <div className="bg-purple-500 h-full rounded-full transition-all duration-800" style={{ width: `${(stats.avgPronunciation / 9) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Last Evaluated: {stats.lastTestDate ? new Date(stats.lastTestDate).toLocaleDateString() : 'Never'}</span>
            
            {stats.totalTests > 0 && (
              <div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex items-center gap-1 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Data</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-rose-400 font-semibold text-[10px]">Clear history?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onReset();
                        setConfirmReset(false);
                      }}
                      className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold cursor-pointer"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Historical Diagnostic Mocks Log */}
      <div className="space-y-4">
        <div>
          <h3 className="font-sans text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            <span>Evaluated Mock Tests & Transcripts</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase mt-0.5">
            Click any test to inspect the full Cambridge 4-criteria rubric feedback
          </p>
        </div>

        {historyLogs.length === 0 ? (
          <div className="border border-dashed border-slate-800 bg-slate-950/40 rounded-3xl flex flex-col items-center justify-center p-10 text-center text-slate-500">
            <HelpCircle className="w-8 h-8 opacity-40 mb-2" />
            <p className="text-sm font-semibold text-slate-300">No mock tests evaluated yet.</p>
            <p className="text-xs text-slate-500 mt-1">
              Start Test 1 in the Speaking Exam room to generate your diagnostic report!
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {historyLogs.map((log) => {
              const isExpanded = expandedLogId === log.id;
              const feedback = log.feedback || {};
              const scores = feedback.scores || {};
              const overallBand = scores.overall || feedback.overallBand || 0;

              return (
                <div 
                  key={log.id} 
                  className={`bg-slate-900 border rounded-2xl overflow-hidden transition-all duration-200 shadow-md ${
                    isExpanded ? 'border-cyan-500 ring-1 ring-cyan-500/20' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Header Row */}
                  <div 
                    onClick={() => toggleLog(log.id)}
                    className="p-4 flex items-center justify-between cursor-pointer select-none bg-slate-900/60 hover:bg-slate-900"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold px-2 py-0.5 rounded">
                          {log.part === 3 ? 'Full Mock (Parts 1-3)' : `Part ${log.part}`}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-200 truncate">
                        {log.question}
                      </h4>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="bg-slate-950 border border-slate-800 text-cyan-400 font-mono text-xs font-bold px-3 py-1 rounded-lg">
                        Band {overallBand ? overallBand.toFixed(1) : 'N/A'}
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Detail Panel */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="p-5 border-t border-slate-800 bg-slate-950/60 space-y-4">
                          
                          {/* Motivation sentence if present */}
                          {feedback.motivationSentence && (
                            <div className="bg-cyan-950/30 border border-cyan-800/40 p-3 rounded-xl text-xs text-cyan-200">
                              <strong>Examiner Motivation:</strong> {feedback.motivationSentence}
                            </div>
                          )}

                          {/* Scores Grid */}
                          {scores.fluency !== undefined && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                                <span className="text-[10px] text-slate-400 block font-mono">Fluency (FC)</span>
                                <strong className="text-sm text-cyan-400 font-mono">{scores.fluency}</strong>
                              </div>
                              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                                <span className="text-[10px] text-slate-400 block font-mono">Lexical (LR)</span>
                                <strong className="text-sm text-emerald-400 font-mono">{scores.lexical}</strong>
                              </div>
                              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                                <span className="text-[10px] text-slate-400 block font-mono">Grammar (GRA)</span>
                                <strong className="text-sm text-amber-400 font-mono">{scores.grammar}</strong>
                              </div>
                              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                                <span className="text-[10px] text-slate-400 block font-mono">Pronunciation</span>
                                <strong className="text-sm text-purple-400 font-mono">{scores.pronunciation}</strong>
                              </div>
                            </div>
                          )}

                          {/* Criteria specific breakdown if present */}
                          {feedback.fluencyAndCoherence && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                                <span className="font-bold text-cyan-300 block">FC Key Fix:</span>
                                <p className="text-slate-300">{feedback.fluencyAndCoherence.keyFix}</p>
                              </div>
                              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                                <span className="font-bold text-purple-300 block">PR Rhythm Feedback:</span>
                                <p className="text-slate-300">{feedback.pronunciation?.rhythmFeedback}</p>
                              </div>
                            </div>
                          )}

                          {/* Sentence Corrections if present */}
                          {feedback.grammaticalRange?.sentenceCorrection && (
                            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                              <span className="font-bold text-amber-300 block">Grammar Sentence Correction:</span>
                              <div className="text-rose-400 line-through text-[11px]">
                                &ldquo;{feedback.grammaticalRange.sentenceCorrection.original}&rdquo;
                              </div>
                              <div className="text-emerald-400 font-semibold">
                                &rarr; &ldquo;{feedback.grammaticalRange.sentenceCorrection.corrected}&rdquo;
                              </div>
                              <p className="text-[10px] text-slate-400 pt-0.5">
                                {feedback.grammaticalRange.sentenceCorrection.explanation}
                              </p>
                            </div>
                          )}

                          {/* Lexical Replacements if present */}
                          {feedback.lexicalResource?.replacements && feedback.lexicalResource.replacements.length > 0 && (
                            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs space-y-2">
                              <span className="font-bold text-emerald-300 block">Vocabulary Upgrades:</span>
                              {feedback.lexicalResource.replacements.map((rep: any, idx: number) => (
                                <div key={idx} className="text-[11px] text-slate-300 flex items-center gap-2">
                                  <span className="text-slate-400 line-through">&ldquo;{rep.original}&rdquo;</span>
                                  <span className="text-emerald-400 font-bold">&rarr; &ldquo;{rep.improved}&rdquo;</span>
                                  <span className="text-slate-500 text-[10px]">({rep.reason})</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
