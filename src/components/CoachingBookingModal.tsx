import React, { useState } from 'react';
import { X, Send, CheckCircle2, MessageSquare, MapPin, Calendar, Target, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

interface CoachingBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBand?: number;
}

export default function CoachingBookingModal({ isOpen, onClose, currentBand }: CoachingBookingModalProps) {
  const { userName, targetBand, examTimeline } = useAuth();

  const [studentName, setStudentName] = useState(userName || '');
  const [email, setEmail] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [locationPref, setLocationPref] = useState('The Factory Phnom Penh');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactHandle && !email) {
      setErrorMsg("Please provide your Telegram handle, phone number, or email.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/submit-coaching-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          email,
          contactHandle,
          targetBand,
          currentBand: currentBand || (targetBand - 1.0),
          examTimeline,
          locationPreference: locationPref,
          notes
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed.");

      setSubmitSuccess(data.message || "Your inquiry was sent successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Could not submit inquiry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl relative my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submitSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">Inquiry Received! 🇰🇭</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-sans bg-slate-950 p-4 rounded-2xl border border-slate-800">
              {submitSuccess}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider"
              >
                Back to Examiner Room
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-5 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 fill-amber-400" />
                <span>1-on-1 Band Acceleration Sprints</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Book a Diagnostic Review in Phnom Penh
              </h2>
              <p className="text-xs text-slate-400">
                Work directly with our Senior Native IELTS Specialist (online or at The Factory / BKK1 cafes).
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name:</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Sophea Chea"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Telegram Handle / Phone:</label>
                  <input
                    type="text"
                    required
                    value={contactHandle}
                    onChange={(e) => setContactHandle(e.target.value)}
                    placeholder="e.g. @sopheachea or 012 849 201"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address:</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. candidate@gmail.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Preferred Location:</label>
                <select
                  value={locationPref}
                  onChange={(e) => setLocationPref(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="The Factory Phnom Penh">The Factory Phnom Penh (National Road 2)</option>
                  <option value="BKK1 Cafes">BKK1 Cafes (Boeung Keng Kang 1)</option>
                  <option value="Toul Kork">Toul Kork Location</option>
                  <option value="Online 1-on-1 Video">Online 1-on-1 Video Sprint (Google Meet)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Current Band: <strong className="text-white">{currentBand ? currentBand.toFixed(1) : 'Diagnostic'}</strong></span>
                  <span>Target: <strong className="text-cyan-400">Band {targetBand.toFixed(1)}</strong></span>
                  <span>Timeline: <strong className="text-amber-400">{examTimeline}</strong></span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Inquiry...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Diagnostic Inquiry to @Ieltswizard</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}
