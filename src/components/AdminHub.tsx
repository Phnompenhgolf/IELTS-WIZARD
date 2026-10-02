import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, QrCode, Database, Users, MessageSquare, 
  ExternalLink, CheckCircle2, Clock, AlertCircle, RefreshCw, Copy, Check, ChevronRight, Sparkles 
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

export default function AdminHub() {
  const { user, isDemo, studentProfile } = useAuth();
  const [adminData, setAdminData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedDbId, setCopiedDbId] = useState(false);
  const [copiedAba, setCopiedAba] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'leads' | 'firestore'>('overview');

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      const data = await res.json();
      setAdminData(data);
    } catch (err) {
      console.error("Failed fetching admin overview:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleCopyDb = () => {
    navigator.clipboard.writeText('ai-studio-d9f75ec7-5d62-4301-b621-e9690ad08a25');
    setCopiedDbId(true);
    setTimeout(() => setCopiedDbId(false), 2000);
  };

  const handleCopyAba = () => {
    navigator.clipboard.writeText('001 849 203');
    setCopiedAba(true);
    setTimeout(() => setCopiedAba(false), 2000);
  };

  const handleUpdateLeadStatus = async (leadId: string, status: string) => {
    try {
      await fetch('/api/admin/update-lead-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, status })
      });
      fetchOverview();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 py-2">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-red-950/30 to-slate-900 border border-red-900/50 rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-red-400 font-mono text-xs font-bold uppercase tracking-wider mb-1">
            <QrCode className="w-4 h-4 text-red-400" />
            <span>Phnom Penh IELTS Center Operations Hub 🇰🇭</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight font-sans">
            ABA Pay & Bakong KHQR Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Audit student payments, inspect database records, and follow up with coaching leads.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOverview}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'overview'
              ? 'bg-red-700 text-white shadow'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>ABA Pay / KHQR Audit ({adminData?.payments?.length || 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('leads')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'leads'
              ? 'bg-red-700 text-white shadow'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>1-on-1 Coaching Leads ({adminData?.leads?.length || 0})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('firestore')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'firestore'
              ? 'bg-red-700 text-white shadow'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Firestore Backend Guide</span>
        </button>
      </div>

      {/* SUB-TAB 1: KHQR / ABA PAY AUDIT */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* ABA Pay / KHQR Active Configuration Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center font-bold">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Bakong KHQR Active Setup</h3>
                    <p className="text-[11px] text-slate-400">Direct Deposit to ABA Bank Account</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Active in App
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs space-y-2 text-slate-300">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Merchant Name:</span>
                  <span className="text-slate-200 font-bold">PHNOM PENH IELTS ACADEMY</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">ABA Account No.:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-cyan-400 font-mono font-bold">001 849 203</span>
                    <button
                      type="button"
                      onClick={handleCopyAba}
                      className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 cursor-pointer"
                    >
                      {copiedAba ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Pass Price:</span>
                  <span className="text-emerald-400 font-bold font-mono">20,000 KHR ($5.00 USD)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Supported Apps:</span>
                  <span className="text-slate-300">ABA Mobile, Bakong, Canadia, Acleda</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 space-y-1.5 leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-850">
                <strong className="text-slate-200 block text-xs">How you receive funds:</strong>
                <p>1. When students finish their 3 free tests, they scan your QR code with ABA Mobile or any Bakong banking app.</p>
                <p>2. Funds transfer instantly directly into your ABA Bank balance.</p>
                <p>3. The student submits their transaction reference code or slip screenshot, instantly logging it below for easy audit.</p>
              </div>
            </div>

            {/* Custom Account Settings Guide */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2 text-cyan-400 text-xs font-mono font-bold uppercase">
                  <Sparkles className="w-4 h-4" />
                  <span>Customizing Your Bank Coordinates</span>
                </div>
                <h3 className="font-bold text-white text-sm">Update to Your Own ABA Account</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  You can personalize the ABA Bank account number and Merchant Title directly in <code className="text-cyan-300 font-mono">src/components/KhqrPaymentModal.tsx</code> or provide your official Bakong KHQR image for your school.
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs space-y-2 text-slate-300">
                <div className="font-semibold text-white">Production Recommendation:</div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Open your ABA Mobile app &gt; Tap <strong>Receive Money</strong> &gt; Save your personal Bakong KHQR. You can replace the QR code in the app with your personal merchant QR code so all student payments go directly to your personal account.
                </p>
              </div>

              <div className="pt-2 text-[11px] text-slate-400 font-mono">
                No third-party transaction fees or card merchant commissions.
              </div>
            </div>
          </div>

          {/* Payment Audit Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-400" />
              <span>Incoming ABA Pay / KHQR Transactions Log</span>
            </h3>

            {(!adminData?.payments || adminData.payments.length === 0) ? (
              <p className="text-xs text-slate-400 py-4 text-center">No payment transactions recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-800">
                {adminData.payments.map((pay: any) => (
                  <div key={pay.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-red-950 text-red-400 border border-red-800 flex items-center justify-center font-mono font-bold text-[10px]">
                        KHQR
                      </span>
                      <div>
                        <span className="font-semibold text-slate-200">{pay.studentName}</span>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Ref: <code className="text-cyan-400">{pay.transactionCode}</code> • {new Date(pay.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-emerald-400">{pay.amount}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] uppercase font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{pay.status}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: 1-ON-1 COACHING LEADS */}
      {activeSubTab === 'leads' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span>Private 1-on-1 Band Acceleration Sprint Inquiries</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Students requesting private reviews at The Factory, BKK1 cafes, or online with Senior Specialist Marcus / @Ieltswizard.
              </p>
            </div>

            {(!adminData?.leads || adminData.leads.length === 0) ? (
              <p className="text-xs text-slate-400 py-6 text-center">No coaching inquiries received yet.</p>
            ) : (
              <div className="space-y-3">
                {adminData.leads.map((lead: any) => (
                  <div 
                    key={lead.id} 
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-850 pb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-sm text-slate-100">{lead.studentName}</strong>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                            Aiming for Band {lead.targetBand}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(lead.timestamp).toLocaleDateString()} {new Date(lead.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">Status:</span>
                        <select
                          value={lead.status}
                          onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                          className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2 py-1 text-[11px]"
                        >
                          <option value="new">New Inquiry</option>
                          <option value="contacted">Contacted</option>
                          <option value="booked">Booked Sprint</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-300">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Contact Info:</span>
                        <span className="font-semibold text-cyan-300">{lead.contactHandle}</span>
                        {lead.email && <div className="text-slate-400">{lead.email}</div>}
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Timeline:</span>
                        <span className="font-semibold text-amber-300">{lead.examTimeline}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Preferred Location:</span>
                        <span className="text-slate-200">{lead.locationPreference}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {lead.contactHandle?.startsWith('@') ? (
                        <a
                          href={`https://t.me/${lead.contactHandle.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px]"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat on Telegram</span>
                        </a>
                      ) : null}

                      {lead.email && (
                        <a
                          href={`mailto:${lead.email}?subject=IELTS Speaking Band Acceleration Sprint Follow-up`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px]"
                        >
                          <span>Email Student</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: FIRESTORE BACKEND ACCESS GUIDE */}
      {activeSubTab === 'firestore' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider mb-1">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Firebase Firestore Developer Guidelines</span>
            </div>
            <h3 className="text-lg font-bold text-white font-sans">
              How to Access and Manage Your Firestore Database
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Your application is connected to a dedicated persistent cloud database on Google Cloud.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs space-y-3 font-mono">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-slate-400">Firestore Database ID:</span>
              <div className="flex items-center gap-2">
                <code className="text-cyan-300 font-bold">ai-studio-d9f75ec7-5d62-4301-b621-e9690ad08a25</code>
                <button
                  type="button"
                  onClick={handleCopyDb}
                  className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 cursor-pointer"
                >
                  {copiedDbId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-slate-400">GCP Project ID:</span>
              <code className="text-slate-200">gen-lang-client-0176659757</code>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed font-sans">
            <h4 className="font-bold text-white text-sm">Where User Records and Diagnostic Logs Live:</h4>
            
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2">
              <div className="flex items-start gap-2">
                <span className="font-mono text-cyan-400 font-bold text-xs shrink-0">1. /users/{`{userId}`}</span>
                <p className="text-slate-300 text-xs">
                  Stores user profile records: <code className="text-cyan-300 font-mono">email</code>, <code className="text-cyan-300 font-mono">displayName</code>, <code className="text-cyan-300 font-mono">testCount</code> (0 to 3+), <code className="text-cyan-300 font-mono">isSubscribed</code> (boolean), and activity timestamps.
                </p>
              </div>
              <div className="flex items-start gap-2 pt-2 border-t border-slate-850">
                <span className="font-mono text-cyan-400 font-bold text-xs shrink-0">2. /users/{`{userId}`}/tests/{`{testId}`}</span>
                <p className="text-slate-300 text-xs">
                  Stores every evaluated IELTS speaking test: speech transcripts, Band scores across FC, LR, GRA, PR, and Cambridge examiner recommendations.
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a
                href="https://console.cloud.google.com/firestore/databases/ai-studio-d9f75ec7-5d62-4301-b621-e9690ad08a25/data?project=gen-lang-client-0176659757"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20"
              >
                <span>Open Firestore in Google Cloud Console</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
