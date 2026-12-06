import React from 'react';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Sparkles, BookOpen, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, QrCode } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthGate() {
  const { loginWithGoogle, loginAsDemo, loading } = useAuth();

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl relative overflow-hidden"
      >
        {/* Ambient glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -ml-10 -mb-10"></div>

        <div className="text-center space-y-5 relative z-10">
          {/* Logo badge with Cambodian flag */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center text-3xl shadow-xl shadow-cyan-500/20 ring-2 ring-cyan-400/40">
            🇰🇭
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-black font-sans tracking-tight text-white">
              Phnom Penh IELTS Examiner & Diagnostic Bot
            </h2>
            <p className="text-[10px] text-cyan-400 font-mono tracking-wider uppercase font-bold">
              Cambridge Speaking Simulation Standard
            </p>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Conduct realistic IELTS Speaking tests (Parts 1, 2, and 3) with rigorous band evaluations and phonetic breakdowns. Your first 3 full tests are 100% free!
          </p>

          <div className="border-t border-b border-slate-800 py-4 my-4 text-left space-y-2.5">
            <h4 className="text-[10px] text-slate-400 uppercase font-mono tracking-widest font-bold">
              What is included:
            </h4>
            
            <div className="flex gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200">3 Free Full Mock Tests (Parts 1–3)</strong>
                <p className="text-[11px] text-slate-400 mt-0.5">Instant scoring across Fluency, Lexical, Grammar, and Pronunciation.</p>
              </div>
            </div>

            <div className="flex gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200">ORE System (Part 3 Master Formula)</strong>
                <p className="text-[11px] text-slate-400 mt-0.5">20 benchmark questions with speech dictation & native audio.</p>
              </div>
            </div>

            <div className="flex gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200">Senior Native 1-on-1 Sprints</strong>
                <p className="text-[11px] text-slate-400 mt-0.5">Diagnostic referrals in Phnom Penh (The Factory & BKK1 cafes).</p>
              </div>
            </div>
          </div>

          {/* Sign In / Demo Action Buttons */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={loginWithGoogle}
              disabled={loading}
              className="w-full bg-slate-950 hover:bg-slate-850 text-slate-100 border border-slate-800 hover:border-slate-700 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer transition shadow-md"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.13-4.53z" fill="#EA4335" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center justify-center my-2">
              <div className="w-full border-t border-slate-800"></div>
              <span className="mx-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest bg-slate-900 px-1 shrink-0">OR</span>
              <div className="w-full border-t border-slate-800"></div>
            </div>

            <button
              type="button"
              onClick={loginAsDemo}
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-500/20 transition"
            >
              <span>Start Instant Diagnostic (Demo Student)</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
            <p className="text-[10px] text-slate-500 font-mono text-center">
              Instant access without credentials to practice immediately.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
