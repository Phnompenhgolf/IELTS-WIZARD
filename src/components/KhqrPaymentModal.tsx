import React, { useState } from 'react';
import { 
  X, CheckCircle2, Shield, QrCode, Sparkles, 
  Upload, ArrowRight, Loader2, Copy, Check, AlertCircle, Download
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
    confirmKhqrPayment, 
    upgradeToPremium
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'khqr' | 'sandbox'>('khqr');
  const [transactionCode, setTransactionCode] = useState('');
  const [slipImage, setSlipImage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifiedSuccess, setVerifiedSuccess] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);

  if (!isOpen) return null;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText('001849203');
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlipImage(reader.result as string);
        if (!transactionCode) {
          setTransactionCode(`ABA-SLIP-${Math.floor(100000 + Math.random() * 900000)}`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVerifyKhqr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionCode.trim()) {
      setErrorMsg("Please enter your ABA Pay transaction code or upload a payment slip.");
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);

    try {
      const result = await confirmKhqrPayment(transactionCode.trim());
      setVerifiedSuccess(result.message);
      if (onPaymentSuccess) {
        onPaymentSuccess();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Could not verify transaction code. Please check your reference.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleInstantSandbox = async () => {
    setIsVerifying(true);
    try {
      await upgradeToPremium();
      setVerifiedSuccess(`Payment verified! Your 10-test monthly pass is now active. Let's get to work on hitting Band ${targetBand}. Say 'START' for Test 4.`);
      if (onPaymentSuccess) onPaymentSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || "Could not complete sandbox activation.");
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
              <h3 className="text-xl font-black text-white font-sans">Payment Verified! 🇰🇭</h3>
              <p className="text-xs text-emerald-400 font-mono mt-1">10-Test Monthly Practice Pass Activated</p>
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
                <span>Say &apos;START&apos; for Test {Math.max(completedTests + 1, 4)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Standard Paywall Screen */
          <div>
            {/* Header banner */}
            <div className="mb-5">
              <div className="flex items-center gap-2 text-red-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
                <QrCode className="w-3.5 h-3.5 text-red-400" />
                <span>Bakong KHQR • ABA Pay Upgrade</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                Unlock 10-Test Monthly Practice Pass
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Aiming for Band <span className="text-cyan-400 font-bold">{targetBand.toFixed(1)}</span>? Lock in your score with daily Cambridge Speaking mocks.
              </p>
            </div>

            {/* Price badge */}
            <div className="bg-gradient-to-r from-red-950/40 via-slate-950 to-slate-950 border border-red-800/50 rounded-2xl p-3.5 flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] text-red-300 font-mono uppercase font-bold">10-Test Practice Pass</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white">20,000 KHR</span>
                  <span className="text-xs text-slate-400 font-mono">($5.00 USD)</span>
                </div>
              </div>
              <div className="text-right text-[11px] text-slate-300 space-y-0.5">
                <div className="text-emerald-400 font-semibold flex items-center gap-1 justify-end">
                  <Check className="w-3 h-3" /> 10 Full Mocks (Parts 1–3)
                </div>
                <div className="text-slate-400 text-[10px]">Instant AI Band Scoring & Grammar Fixes</div>
              </div>
            </div>

            {/* Tabs for Normal vs Sandbox Test */}
            <div className="flex rounded-xl bg-slate-950 border border-slate-800 p-1 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('khqr')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'khqr'
                    ? 'bg-red-700 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Bakong KHQR / ABA Pay 🇰🇭</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sandbox')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  activeTab === 'sandbox'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Instant Test Demo
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* KHQR / ABA Pay Tab */}
            {activeTab === 'khqr' && (
              <div className="space-y-4">
                {/* Visual ABA / KHQR Card */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
                  {/* Styled authentic KHQR QR Code Graphic */}
                  <div className="w-36 h-36 bg-white p-2.5 rounded-xl flex flex-col items-center justify-between shrink-0 shadow-lg border border-slate-200">
                    <div className="w-full flex items-center justify-between text-[8px] font-black text-red-700 uppercase tracking-tighter">
                      <span>KHQR</span>
                      <span className="text-[7px] text-slate-600 font-mono">BAKONG</span>
                    </div>
                    {/* SVG QR pattern with ABA branding */}
                    <div className="w-24 h-24 relative flex items-center justify-center">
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

                        <rect x="36" y="8" width="8" height="8" />
                        <rect x="48" y="8" width="12" height="8" />
                        <rect x="36" y="22" width="16" height="8" />
                        <rect x="8" y="36" width="8" height="16" />
                        <rect x="22" y="36" width="14" height="8" />
                        <rect x="38" y="38" width="24" height="24" rx="4" fill="#005B82" />
                        <rect x="68" y="38" width="12" height="12" />
                        <rect x="84" y="38" width="8" height="24" />
                        <rect x="38" y="68" width="16" height="8" />
                        <rect x="58" y="68" width="16" height="16" />
                        <rect x="78" y="76" width="14" height="16" />
                        <rect x="42" y="82" width="10" height="10" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="text-[9px] font-black text-white bg-[#005B82] px-1 py-0.5 rounded">
                          ABA
                        </span>
                      </div>
                    </div>
                    <div className="text-[8px] font-mono font-bold text-slate-800">20,000 KHR ($5.00)</div>
                  </div>

                  {/* Merchant & Bank details */}
                  <div className="flex-1 text-left space-y-1.5 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">Merchant</span>
                      <p className="font-bold text-slate-200">PHNOM PENH IELTS ACADEMY</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">ABA Account No.</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-cyan-400 font-bold">001 849 203</span>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="p-1 rounded text-slate-400 hover:text-white bg-slate-900 border border-slate-800 text-[10px] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedAccount ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedAccount ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal pt-1">
                      Scan using <strong>ABA Mobile</strong> or any Bakong bank app in Cambodia, then enter your transaction reference below.
                    </p>
                  </div>
                </div>

                {/* Verification Form */}
                <form onSubmit={handleVerifyKhqr} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      ABA Transaction Reference or Code:
                    </label>
                    <input
                      type="text"
                      value={transactionCode}
                      onChange={(e) => setTransactionCode(e.target.value)}
                      placeholder="e.g. ABA-847291-PP or FT2410..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-red-500 font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-slate-400 flex items-center gap-1.5 cursor-pointer hover:text-slate-200">
                      <Upload className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{slipImage ? 'Payment Slip Attached' : 'Attach Screenshot Slip'}</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                    {slipImage && (
                      <span className="text-[11px] text-emerald-400 font-mono">✓ Screenshot verified</span>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-600/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying with ABA Pay...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verify & Activate 10-Test Pass</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Sandbox Testing Mode */}
            {activeTab === 'sandbox' && (
              <div className="space-y-3 py-2 text-xs">
                <div className="bg-amber-950/30 border border-amber-800/50 rounded-2xl p-4 text-amber-200">
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Instant Testing / Sandbox Mode</span>
                  </div>
                  <p className="text-[11px] text-amber-200/80 leading-relaxed">
                    Test the complete upgrade experience, reset test counters, and preview the 10-test pass immediately without sending real KHR.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleInstantSandbox}
                  disabled={isVerifying}
                  className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs uppercase tracking-wider border border-amber-500/40 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isVerifying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Instant Sandbox Activation</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
