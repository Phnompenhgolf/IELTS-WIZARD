import React, { useState } from 'react';
import { STRATEGY_STEPS, IELTS_CRITERIA_EXPLANATION } from '../data/ieltsQuestions';
import { Award, Zap, AlertTriangle, Lightbulb, Compass, FileText, Printer } from 'lucide-react';
import { motion } from 'motion/react';
import Part2WorksheetModal from './Part2WorksheetModal';

interface StrategyGuideProps {
  onNavigateToOre?: () => void;
}

export default function StrategyGuide({ onNavigateToOre }: StrategyGuideProps) {
  const [showWorksheetModal, setShowWorksheetModal] = useState(false);
  return (
    <div className="space-y-12 py-4">
      {/* Introduction Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-8 text-white shadow-2xl"
      >
        <div className="absolute right-0 top-0 -mr-6 -mt-6 w-48 h-48 rounded-full bg-slate-800 opacity-25 blur-2xl"></div>
        <div className="relative max-w-2xl">
          <span className="inline-block bg-cyan-950/65 px-3 py-1 rounded-full text-[10px] font-mono tracking-wider text-cyan-400 mb-4 border border-cyan-500/20">
            STRATEGIC SCORE OPTIMIZATION
          </span>
          <h2 className="font-sans text-3xl font-extrabold tracking-tight mb-3">
            The Optimal IELTS Speaking Formula
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            IELTS Speaking is not an IQ test; it is an assessment of structured communication and language adaptability. Using structured patterns like the <strong>PPF Chronological method</strong> or our proprietary <strong>Phnom Penh ORE System (Opinion, Reason, Example)</strong> directly elevates your coherence score past a Band 8.0.
          </p>
          {onNavigateToOre && (
            <button
              type="button"
              onClick={onNavigateToOre}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/20 transition cursor-pointer"
            >
              <span>Explore ORE Part 3 Interactive Lab</span>
              <span>→</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Criteria Breakdown */}
      <div className="space-y-6">
        <div>
          <h3 className="font-sans text-xl font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" />
            The 4 Pillars of Band Evaluators
          </h3>
          <p className="text-xs text-slate-400 font-mono tracking-wider mt-1 uppercase">How examiners gauge your spoken responses</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {IELTS_CRITERIA_EXPLANATION.map((crit, idx) => (
            <motion.div 
              key={crit.name}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="font-sans font-bold text-base text-slate-100 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  {crit.name}
                </span>
                <span className="bg-cyan-950 border border-cyan-500/20 text-cyan-455 font-mono text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                  Weight: {crit.weight}
                </span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed mb-4">{crit.highScoring}</p>
              
              <div className="bg-amber-955/20 border border-amber-900/30 p-3.5 rounded-xl flex gap-2.5 items-start">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-400">Pitfall to Avoid</h4>
                  <p className="text-slate-350 text-[11px] mt-0.5 leading-normal">{crit.avoid}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Part Strategies (Bento Steps) */}
      <div className="space-y-6">
        <div>
          <h3 className="font-sans text-xl font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-cyan-400" />
            Speaking Module Walkthrough Formulas
          </h3>
          <p className="text-xs text-slate-400 font-mono tracking-wider mt-1 uppercase">Optimal architectural setups for Parts 1, 2, and 3</p>
        </div>

        <div className="space-y-8">
          {STRATEGY_STEPS.map((strat, idx) => (
            <motion.div 
              key={strat.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col lg:flex-row"
            >
              {/* Left Bar Indicator */}
              <div className="bg-slate-950 border-r border-slate-850 p-6 lg:w-1/3 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950 border border-cyan-500/20 px-2 py-0.5 rounded">
                    Part {idx + 1}
                  </span>
                  <h4 className="font-sans text-lg font-bold text-slate-100 mt-2.5 leading-tight">{strat.title}</h4>
                  <p className="text-xs text-cyan-300 font-semibold mt-1">{strat.subtitle}</p>
                </div>
                <p className="text-slate-400 text-[11px] mt-4 leading-relaxed">{strat.details}</p>
              </div>

              {/* Right Steps Breakdown */}
              <div className="p-6 flex-1 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {strat.steps.map((subStep, sIdx) => (
                    <div key={subStep.name} className="bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                      <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-mono text-[10px] font-bold flex items-center justify-center mb-2.5 shadow-sm shadow-cyan-500/10">
                        {sIdx + 1}
                      </span>
                      <h5 className="text-xs font-bold text-slate-150 mb-1 font-sans">{subStep.name}</h5>
                      <p className="text-slate-405 text-[11px] leading-relaxed">{subStep.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-xl flex gap-2 items-center text-emerald-300">
                  <Zap className="w-4 h-4 text-emerald-450 shrink-0" />
                  <p className="text-xs leading-normal">
                    <strong className="font-bold text-emerald-400">Golden Examiner Rule:</strong>{" "}
                    <span className="text-slate-300">{strat.goldenRule}</span>
                  </p>
                </div>

                {idx === 1 && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowWorksheetModal(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition cursor-pointer shadow-md"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Download / Print Part 2 Structure Worksheet PDF</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Part 2 Structure Worksheet & PDF Modal */}
      <Part2WorksheetModal
        isOpen={showWorksheetModal}
        onClose={() => setShowWorksheetModal(false)}
      />
    </div>
  );
}
