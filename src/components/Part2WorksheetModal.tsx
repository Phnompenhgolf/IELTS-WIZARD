import React, { useState } from 'react';
import { 
  X, Printer, Download, Sparkles, Clock, CheckCircle2, Copy, Check, 
  HelpCircle, ChevronRight, BookOpen, Edit3, ArrowRight, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PART2_STRUCTURE_BLOCKS, 
  PART2_SAMPLE_TEMPLATES, 
  PART2_GOLDEN_RULES,
  Part2TopicTemplate 
} from '../data/part2WorksheetData';
import { useAuth } from '../context/AuthContext';

interface Part2WorksheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopicTitle?: string;
  initialBullets?: string[];
  onApplyNotesToScratchpad?: (notes: string) => void;
}

export default function Part2WorksheetModal({
  isOpen,
  onClose,
  initialTopicTitle,
  initialBullets,
  onApplyNotesToScratchpad
}: Part2WorksheetModalProps) {
  const { userName, targetBand } = useAuth();

  // Active template or custom
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('device');
  const [customCueTitle, setCustomCueTitle] = useState<string>(initialTopicTitle || "Describe an electronic device that is essential to your work or daily life.");
  const [block1Text, setBlock1Text] = useState<string>(PART2_SAMPLE_TEMPLATES[0].block1Notes);
  const [block2Text, setBlock2Text] = useState<string>(PART2_SAMPLE_TEMPLATES[0].block2Notes);
  const [block3Text, setBlock3Text] = useState<string>(PART2_SAMPLE_TEMPLATES[0].block3Notes);
  const [block4Text, setBlock4Text] = useState<string>(PART2_SAMPLE_TEMPLATES[0].block4Notes);

  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSelectTemplate = (template: Part2TopicTemplate) => {
    setSelectedTemplateId(template.id);
    setCustomCueTitle(template.cueCardSample);
    setBlock1Text(template.block1Notes);
    setBlock2Text(template.block2Notes);
    setBlock3Text(template.block3Notes);
    setBlock4Text(template.block4Notes);
  };

  const handleApplyToScratchpad = () => {
    const combinedNotes = `[1. Hook/Intro]: ${block1Text}\n[2. Features/Details]: ${block2Text}\n[3. Story/Event]: ${block3Text}\n[4. Reflection/Future]: ${block4Text}`;
    if (onApplyNotesToScratchpad) {
      onApplyNotesToScratchpad(combinedNotes);
    }
    onClose();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleCopyText = () => {
    const text = `IELTS SPEAKING PART 2 STRUCTURE WORKSHEET
Candidate: ${userName || 'Student'} | Target Band: ${targetBand || 7.0}
Topic: ${customCueTitle}

[BLOCK 1: HOOK & BACKGROUND (0:00 - 0:30)]
${block1Text}

[BLOCK 2: SENSORY & TECHNICAL DETAILS (0:30 - 1:00)]
${block2Text}

[BLOCK 3: STORY / TURNING POINT (1:00 - 1:30)]
${block3Text}

[BLOCK 4: REFLECTION & FUTURE SPECULATION (1:30 - 2:00)]
${block4Text}
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      {/* Print-Only Styles for Beautiful PDF Generation */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #part2-printable-worksheet, #part2-printable-worksheet * {
            visibility: visible;
          }
          #part2-printable-worksheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
          .print-border {
            border: 1px solid #1e293b !important;
          }
          .print-bg-gray {
            background-color: #f8fafc !important;
          }
        }
      `}</style>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto"
      >
        {/* Top Header Bar */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-5 gap-4 no-print">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-sm border border-amber-500/30">
                <FileText className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-mono uppercase bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded font-bold">
                  Official IELTS Speaking Formula
                </span>
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Part 2 Structure Worksheet & PDF Planner 📄
                </h2>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Master the 4-Block Chronological Flow (0:00 to 2:00). Export to PDF or apply keywords to your test scratchpad.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition cursor-pointer"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Download PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Template Selector Bar (no-print) */}
        <div className="mb-6 space-y-2 no-print">
          <span className="text-xs font-mono uppercase text-slate-400 font-bold block">
            Load Pre-Configured Benchmark Template:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {PART2_SAMPLE_TEMPLATES.map((tmpl) => (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tmpl)}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
                  selectedTemplateId === tmpl.id
                    ? 'bg-slate-800 text-cyan-300 border-cyan-500 ring-1 ring-cyan-500/40'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-xl">{tmpl.icon}</span>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-slate-200 truncate">{tmpl.topicType}</div>
                  <div className="text-[10px] text-slate-400 truncate">{tmpl.cueCardSample}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Printable Section Container (Visible on screen and during PDF print) */}
        <div id="part2-printable-worksheet" className="space-y-6">
          {/* Worksheet PDF Header */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-bold">
                CAMBRIDGE IELTS SPEAKING • PART 2 MASTER WORKSHEET
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
                Target Score: Band {targetBand.toFixed(1)} Long Turn Architecture
              </h3>
            </div>
            <div className="text-right text-[11px] font-mono text-slate-400">
              <div>Candidate: <strong className="text-white">{userName || 'Student'}</strong></div>
              <div>Date: {new Date().toLocaleDateString('en-GB')}</div>
            </div>
          </div>

          {/* Cue Card Prompt Box */}
          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-xs space-y-1.5">
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
              Candidate Cue Card Prompt:
            </span>
            <input
              type="text"
              value={customCueTitle}
              onChange={(e) => setCustomCueTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-medium focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* The 4-Block Chronological Structure Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Block 1 */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px] font-mono">1</span>
                    Block 1: Hook & Context
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">0:00 – 0:30</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-2">
                  Who / What / Where / When / Paraphrase
                </p>
                <textarea
                  rows={3}
                  value={block1Text}
                  onChange={(e) => setBlock1Text(e.target.value)}
                  placeholder="Keywords only: e.g. MacBook M2 • 2 yrs ago • thesis writing..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <div className="text-[10px] text-slate-500 font-sans italic pt-1">
                Starter: &ldquo;I&apos;d like to speak about ... which holds a special place in my routine.&rdquo;
              </div>
            </div>

            {/* Block 2 */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-mono">2</span>
                    Block 2: Sensory & Technical Details
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">0:30 – 1:00</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-2">
                  Appearance / Key Features / 3-4 vivid adjectives
                </p>
                <textarea
                  rows={3}
                  value={block2Text}
                  onChange={(e) => setBlock2Text(e.target.value)}
                  placeholder="Keywords only: e.g. ultra-slim chassis • tactile keys • 18hr stamina..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>
              <div className="text-[10px] text-slate-500 font-sans italic pt-1">
                Starter: &ldquo;In terms of its distinctive characteristics, what immediately sets it apart is ...&rdquo;
              </div>
            </div>

            {/* Block 3 */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-mono">3</span>
                    Block 3: The Narrative Story / Episode
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">1:00 – 1:30</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-2">
                  Specific challenge or memorable incident that occurred
                </p>
                <textarea
                  rows={3}
                  value={block3Text}
                  onChange={(e) => setBlock3Text(e.target.value)}
                  placeholder="Keywords only: e.g. power blackout • deadline midnight • saved at cafe..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <div className="text-[10px] text-slate-500 font-sans italic pt-1">
                Starter: &ldquo;A particularly memorable occasion that exemplifies this was ...&rdquo;
              </div>
            </div>

            {/* Block 4 */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px] font-mono">4</span>
                    Block 4: Emotional Reflection & Future
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">1:30 – 2:00</span>
                </div>
                <p className="text-[11px] text-slate-400 mb-2">
                  Why it matters emotionally / Life without it / Future
                </p>
                <textarea
                  rows={3}
                  value={block4Text}
                  onChange={(e) => setBlock4Text(e.target.value)}
                  placeholder="Keywords only: e.g. lifeline • chaotic without it • future AI tools..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="text-[10px] text-slate-500 font-sans italic pt-1">
                Starter: &ldquo;Looking back now, I realize the primary reason this resonates with me is ...&rdquo;
              </div>
            </div>
          </div>

          {/* Examiner Rubrics Checklist on PDF */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-2">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
              Examiner Assessment Verification (Official 4 Criteria):
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-300">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <strong className="text-cyan-400 block">Fluency:</strong>
                Continuous speech for full 2 mins without self-correction stops.
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <strong className="text-emerald-400 block">Lexical:</strong>
                Collocations and idioms integrated naturally without forcing.
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <strong className="text-amber-400 block">Grammar:</strong>
                Past tense narrative, present condition, and conditional speculation.
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <strong className="text-purple-400 block">Pronunciation:</strong>
                Variable pitch, expressive chunking, and natural sentence stress.
              </div>
            </div>
          </div>
        </div>

        {/* Modal Action Footer (no-print) */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={handleCopyText}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Text Template'}</span>
          </button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {onApplyNotesToScratchpad && (
              <button
                type="button"
                onClick={handleApplyToScratchpad}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-cyan-400/20"
              >
                <span>Apply to Test Scratchpad</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintPdf}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/30"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save / Print PDF</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
