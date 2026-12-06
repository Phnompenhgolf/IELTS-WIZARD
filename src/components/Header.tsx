import React, { useState } from 'react';
import { 
  BookOpen, GraduationCap, BarChart3, Share2, ClipboardCheck, 
  LogOut, LogIn, Sparkles, Shield, User, Clock, Target, Edit3, X, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { ExamTimeline } from '../types';

interface HeaderProps {
  activeTab: 'exam' | 'strategy' | 'ore' | 'dashboard' | 'admin';
  setActiveTab: (tab: 'exam' | 'strategy' | 'ore' | 'dashboard' | 'admin') => void;
  overallBand: number;
}

export default function Header({ activeTab, setActiveTab, overallBand }: HeaderProps) {
  const [copied, setCopied] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const { 
    user, 
    logout, 
    loginWithGoogle, 
    userName, 
    targetBand, 
    examTimeline, 
    completedTests, 
    isSubscribed, 
    updateUserState 
  } = useAuth();

  const [editName, setEditName] = useState(userName);
  const [editBand, setEditBand] = useState<number>(targetBand);
  const [editTimeline, setEditTimeline] = useState<ExamTimeline>(examTimeline);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserState({
      user_name: editName.trim() || 'Student',
      target_band: editBand,
      exam_timeline: editTimeline
    });
    setShowEditProfileModal(false);
  };

  return (
    <>
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
          
          {/* Phnom Penh Branding */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('exam')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-sans font-black text-sm shadow-md shadow-cyan-500/20 ring-1 ring-cyan-400/40">
              🇰🇭
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-sans font-black text-slate-100 text-xs sm:text-base tracking-tight leading-tight">
                  Phnom Penh <span className="text-cyan-400">IELTS Examiner</span>
                </h1>
                <span className="text-[10px] uppercase font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 px-1.5 py-0.5 rounded hidden sm:inline">
                  Bot
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider flex items-center gap-1">
                <span>Cambridge-Standard Diagnostic Mocks</span>
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-950/80 border border-slate-800 p-1 rounded-xl">
            <button
              type="button"
              id="nav-exam-tab"
              onClick={() => setActiveTab('exam')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'exam'
                  ? 'bg-slate-800 text-cyan-300 shadow-sm border border-slate-700/60'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className={`w-3.5 h-3.5 ${activeTab === 'exam' ? 'text-cyan-400' : 'text-slate-400'}`} />
              Speaking Exam
            </button>
            <button
              type="button"
              id="nav-strategy-tab"
              onClick={() => setActiveTab('strategy')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'strategy'
                  ? 'bg-slate-800 text-cyan-300 shadow-sm border border-slate-700/60'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className={`w-3.5 h-3.5 ${activeTab === 'strategy' ? 'text-cyan-400' : 'text-slate-400'}`} />
              Band Rubrics
            </button>
            <button
              type="button"
              id="nav-ore-tab"
              onClick={() => setActiveTab('ore')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'ore'
                  ? 'bg-gradient-to-r from-amber-500/20 via-indigo-600/30 to-emerald-500/20 text-amber-300 shadow-sm border border-amber-500/40 ring-1 ring-amber-400/30'
                  : 'text-slate-400 hover:text-amber-300'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${activeTab === 'ore' ? 'text-amber-400' : 'text-amber-500/80'}`} />
              <span>ORE System</span>
              <span className="text-[9px] font-mono px-1 py-0.2 bg-amber-500/20 text-amber-300 rounded font-bold">
                P3
              </span>
            </button>
            <button
              type="button"
              id="nav-dashboard-tab"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-slate-800 text-cyan-300 shadow-sm border border-slate-700/60'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className={`w-3.5 h-3.5 ${activeTab === 'dashboard' ? 'text-cyan-400' : 'text-slate-400'}`} />
              Diagnostics & History
            </button>
            <button
              type="button"
              id="nav-admin-tab"
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-indigo-900/60 text-indigo-300 shadow-sm border border-indigo-700/60'
                  : 'text-slate-400 hover:text-indigo-300'
              }`}
            >
              <Shield className={`w-3.5 h-3.5 ${activeTab === 'admin' ? 'text-indigo-400' : 'text-slate-500'}`} />
              Ops Hub
            </button>
          </nav>

          {/* Student Status & Account */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Student Diagnostic Pill */}
            <button
              type="button"
              onClick={() => {
                setEditName(userName);
                setEditBand(targetBand);
                setEditTimeline(examTimeline);
                setShowEditProfileModal(true);
              }}
              title="Click to edit Diagnostic Goal"
              className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 hover:border-slate-700 px-2.5 py-1.5 rounded-xl transition cursor-pointer text-left"
            >
              <div className="w-6 h-6 rounded-lg bg-cyan-900/60 border border-cyan-700/50 flex items-center justify-center text-xs font-bold text-cyan-300">
                {userName ? userName.charAt(0).toUpperCase() : 'S'}
              </div>
              <div className="hidden sm:flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-200 truncate max-w-[90px]">{userName}</span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950 px-1 rounded border border-cyan-800/80">
                    🎯 Band {targetBand.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-mono">
                  <span className={examTimeline === 'Urgent' ? 'text-amber-400 font-bold' : ''}>
                    {examTimeline}
                  </span>
                  <span>•</span>
                  {isSubscribed ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> 10-Test Pass
                    </span>
                  ) : (
                    <span className="text-cyan-400 font-bold">
                      {Math.min(completedTests, 3)}/3 Free
                    </span>
                  )}
                </div>
              </div>
            </button>

            {/* Average Band indicator */}
            {overallBand > 0 && (
              <div className="hidden md:flex items-center gap-1.5 bg-slate-800/80 border border-slate-700 px-2.5 py-1.5 rounded-xl">
                <span className="text-[9px] uppercase font-mono text-slate-400">Avg Band</span>
                <strong className="text-xs font-mono text-cyan-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                  {overallBand % 1 === 0 ? `${overallBand}.0` : overallBand.toFixed(1)}
                </strong>
              </div>
            )}

            {/* User Session trigger */}
            {user ? (
              <button
                type="button"
                onClick={logout}
                title="Sign out profile"
                className="p-2 py-2 rounded-xl border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-rose-400 bg-slate-950 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={loginWithGoogle}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white bg-slate-950/80 rounded-xl transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Share link */}
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 active:bg-cyan-400 rounded-xl shadow cursor-pointer"
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.span key="copied" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1">
                    <ClipboardCheck className="w-3.5 h-3.5" /> Copied
                  </motion.span>
                ) : (
                  <motion.span key="share" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5" /> Share
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex lg:hidden border-t border-slate-800 bg-slate-950/90 p-1.5 justify-around text-center">
          <button
            type="button"
            onClick={() => setActiveTab('exam')}
            className={`flex items-center gap-1 py-1 px-3 text-[11px] font-bold uppercase rounded-lg ${
              activeTab === 'exam' ? 'text-cyan-400 bg-slate-900 border border-slate-800' : 'text-slate-400'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Mock Test</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('strategy')}
            className={`flex items-center gap-1 py-1 px-3 text-[11px] font-bold uppercase rounded-lg ${
              activeTab === 'strategy' ? 'text-cyan-400 bg-slate-900 border border-slate-800' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Rubrics</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ore')}
            className={`flex items-center gap-1 py-1 px-3 text-[11px] font-bold uppercase rounded-lg ${
              activeTab === 'ore' ? 'text-amber-400 bg-slate-900 border border-amber-800' : 'text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ORE Part 3</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-1 py-1 px-3 text-[11px] font-bold uppercase rounded-lg ${
              activeTab === 'dashboard' ? 'text-cyan-400 bg-slate-900 border border-slate-800' : 'text-slate-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Diagnostics</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-1 py-1 px-3 text-[11px] font-bold uppercase rounded-lg ${
              activeTab === 'admin' ? 'text-indigo-400 bg-slate-900 border border-indigo-800' : 'text-slate-400'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Ops Hub</span>
          </button>
        </div>
      </header>

      {/* Quick Edit Diagnostic Profile Modal */}
      <AnimatePresence>
        {showEditProfileModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={() => setShowEditProfileModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
                  🎯
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">Examiner Diagnostic Profile</h3>
                  <p className="text-xs text-slate-400">Update your name, target band & exam timeline</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    What should the examiner call you?
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    placeholder="e.g. Sophea, Piseth, Alex"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Target Band Score: <span className="text-cyan-400 font-bold">{editBand.toFixed(1)}</span>
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[6.0, 6.5, 7.0, 7.5, 8.0].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setEditBand(b)}
                        className={`py-2 text-xs font-bold rounded-lg border transition ${
                          editBand === b
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                            : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {b.toFixed(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Exam Timeline / Schedule
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Urgent', 'Moderate', 'Casual'] as ExamTimeline[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setEditTimeline(t)}
                        className={`py-2 px-2 text-xs font-bold rounded-xl border text-center transition ${
                          editTimeline === t
                            ? 'bg-slate-800 text-cyan-300 border-cyan-500/60 ring-1 ring-cyan-500/30'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div>{t}</div>
                        <div className="text-[9px] text-slate-400 font-normal">
                          {t === 'Urgent' ? '<30 days' : t === 'Moderate' ? '1-3 months' : '>3 months'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEditProfileModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-xl transition"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
