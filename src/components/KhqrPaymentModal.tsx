import React, { useState } from 'react';
import { 
  X, CheckCircle2, Shield, QrCode, Sparkles, 
  ArrowRight, Loader2, Copy, Check, AlertCircle, Info, ChevronDown, ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

interface KhqrPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess?: () => void;
}

export default function KhqrPaymentModal({ isOpen, onClose, onPaymentSuccess }: KhqrPaymentModalProps) {
  const { 
    targetBand, 
    completedTests, 
    upgradeToPremium
  } = useAuth();

  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifiedSuccess, setVerifiedSuccess] = useState<string | null>(null);
  const [showAbaPreview, setShowAbaPreview] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  if (!isOpen) return null;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText('001849203');
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleActivateFreePass = async () => {
    setIsVerifying(true);
    setErrorMsg(null);
    try {
      await upgradeToPremium();
      setVerifiedSuccess(`Your diagnostic practice pass is now active! Let's get to work on hitting Band ${targetBand.toFixed(1)}. Ready for your next mock test!`);
      if (onPaymentSuccess) onPaymentSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || "Could not complete pass activation.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl relative my-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {verifiedSuccess ? (
          /* Payment Verified Success State */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white font-sans">Practice Pass Active! 🇰🇭</h3>
              <p className="text-xs text-emerald-400 font-mono mt-1">Full Diagnostic Access Unlocked</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left">
              <p className="text-sm text-slate-200 leading-relaxed font-sans font-medium">
                {verifiedSuccess}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                }}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to Next Mock Test</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Open Access Modal Screen */
          <div className="space-y-5">
            {/* Header banner */}
            <div>
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Open Practice Early Access</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                Phnom Penh Diagnostic Practice Pass
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Aiming for Band <span className="text-cyan-400 font-bold">{targetBand.toFixed(1)}</span>? Continue taking Cambridge Speaking simulations and training with the ORE Part 3 system.
              </p>
            </div>

            {/* Status notice badge */}
            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 text-indigo-300 font-bold">
                <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>No Payment Required at this Time</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Bank transfers and ABA Pay gateway integration are currently deferred. All student diagnostic mocks, detailed grammar critiques, and ORE drills are completely open.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Instant 1-Click Activation Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleActivateFreePass}
                disabled={isVerifying}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:opacity-95 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Activating Pass...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Activate Diagnostic Pass (1-Click Free)</span>
                  </>
                )}
              </button>
            </div>

            {/* Optional Collapsible ABA Preview */}
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAbaPreview(!showAbaPreview)}
                className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition py-1"
              >
                <span className="flex items-center gap-1.5 font-mono">
                  <QrCode className="w-3.5 h-3.5 text-slate-500" />
                  Upcoming ABA Pay / Bakong KHQR Info (Preview)
                </span>
                {showAbaPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              <AnimatePresence>
                {showAbaPreview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 overflow-hidden space-y-3"
                  >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4 text-xs">
                      {/* Styled authentic KHQR Graphic */}
                      <div className="w-28 h-28 bg-white p-2 rounded-xl flex flex-col items-center justify-between shrink-0 shadow-lg border border-slate-200">
                        <div className="w-full flex items-center justify-between text-[7px] font-black text-red-700 uppercase">
                          <span>KHQR</span>
                          <span className="text-[6px] text-slate-600 font-mono">BAKONG</span>
                        </div>
                        <div className="w-16 h-16 relative flex items-center justify-center">
                          <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                            <rect x="0" y="0" width="30" height="30" rx="3" />
                            <rect x="5" y="5" width="20" height="20" fill="white" />
                            <rect x="9" y="9" width="12" height="12" />
                            <rect x="70" y="0" width="30" height="30" rx="3" />
                            <rect x="75" y="5" width="20" height="20" fill="white" />
                            <rect x="79" y="9" width="12" height="12" />
                            <rect x="0" y="70" width="30" height="30" rx="3" />
                            <rect x="5" y="75" width="20" height="20" fill="white" />
                            <rect x="9" y="79" width="12" height="12" />
                            <rect x="38" y="38" width="24" height="24" rx="4" fill="#005B82" />
                          </svg>
                          <span className="absolute text-[8px] font-black text-white bg-[#005B82] px-1 rounded">
                            ABA
                          </span>
                        </div>
                        <div className="text-[7px] font-mono text-slate-700">Preview Only</div>
                      </div>

                      <div className="flex-1 space-y-1.5 text-slate-300">
                        <p className="text-[11px] text-slate-400">
                          When you decide to enable payments later, your students will be able to transfer directly to your ABA Bank account via KHQR.
                        </p>
                        <div className="text-[10px] font-mono text-slate-400 pt-1">
                          Status: <span className="text-amber-400 font-bold">Deferred by admin</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
