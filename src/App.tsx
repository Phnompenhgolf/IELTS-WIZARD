import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ExamRoom from './components/ExamRoom';
import StrategyGuide from './components/StrategyGuide';
import OreSystemMaster from './components/OreSystemMaster';
import CumulativeDashboard from './components/CumulativeDashboard';
import AdminHub from './components/AdminHub';
import AuthGate from './components/AuthGate';
import { useAuth } from './context/AuthContext';
import { CumulativeStats, QuestionFeedback } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Award, Zap } from 'lucide-react';

const LOCAL_STATS_KEY = 'ielts_speaking_stats_v1';
const LOCAL_LOGS_KEY = 'ielts_speaking_logs_v1';

const defaultStats: CumulativeStats = {
  totalTests: 0,
  avgFluency: 0,
  avgLexical: 0,
  avgGrammar: 0,
  avgPronunciation: 0,
  avgOverall: 0,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'exam' | 'strategy' | 'ore' | 'dashboard' | 'admin'>('exam');
  const [stats, setStats] = useState<CumulativeStats>(defaultStats);
  const [historyLogs, setHistoryLogs] = useState<any[]>([]);
  const { user, studentProfile, pastTests, saveTestToFirebase, loading } = useAuth();
  const [showNotification, setShowNotification] = useState<{
    text: string;
    type: 'success' | 'info';
  } | null>(null);

  // Initialize statistics based on active context
  useEffect(() => {
    if (user) {
      setHistoryLogs(pastTests);
      
      const totalCount = pastTests.length;
      if (totalCount > 0) {
        const sumFluency = pastTests.reduce((acc, curr) => acc + (curr.feedback?.scores?.fluency || 0), 0);
        const sumLexical = pastTests.reduce((acc, curr) => acc + (curr.feedback?.scores?.lexical || 0), 0);
        const sumGrammar = pastTests.reduce((acc, curr) => acc + (curr.feedback?.scores?.grammar || 0), 0);
        const sumPronun = pastTests.reduce((acc, curr) => acc + (curr.feedback?.scores?.pronunciation || 0), 0);
        const sumOverall = pastTests.reduce((acc, curr) => acc + (curr.feedback?.scores?.overall || 0), 0);

        setStats({
          totalTests: totalCount,
          avgFluency: sumFluency / totalCount,
          avgLexical: sumLexical / totalCount,
          avgGrammar: sumGrammar / totalCount,
          avgPronunciation: sumPronun / totalCount,
          avgOverall: sumOverall / totalCount,
          lastTestDate: pastTests[0]?.timestamp || Date.now()
        });
      } else {
        setStats(defaultStats);
      }
    } else {
      try {
        const savedStats = localStorage.getItem(LOCAL_STATS_KEY);
        const savedLogs = localStorage.getItem(LOCAL_LOGS_KEY);

        if (savedStats) {
          setStats(JSON.parse(savedStats));
        } else {
          setStats(defaultStats);
        }
        if (savedLogs) {
          setHistoryLogs(JSON.parse(savedLogs));
        } else {
          setHistoryLogs([]);
        }
      } catch (err) {
        console.error("Local storage lookup failing:", err);
      }
    }
  }, [user, pastTests]);

  // Display toast alerts
  const triggerToast = (text: string, type: 'success' | 'info' = 'success') => {
    setShowNotification({ text, type });
    setTimeout(() => setShowNotification(null), 3500);
  };

  // Log Turn Feedback and update collective statistics
  const handleSaveFeedback = async (log: {
    question: string;
    part: number;
    feedback: QuestionFeedback;
  }) => {
    if (user) {
      try {
        await saveTestToFirebase({
          question: log.question,
          part: log.part,
          feedback: log.feedback
        });
        
        triggerToast(
          `Grade Calculated! Band ${log.feedback.scores.overall} synchronized with your cloud profile.`,
          'success'
        );
      } catch (err: any) {
        console.error("Failed saving feedback attempt:", err);
        if (err.message === "FREE_LIMIT_REACHED") {
          triggerToast("Trial Limit Received! Upgrade to continue.", "info");
        } else {
          triggerToast("Processed locally. Cloud sync failed.", "info");
        }
      }
    } else {
      const newLogItem = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        question: log.question,
        part: log.part,
        feedback: log.feedback,
      };

      const updatedLogs = [newLogItem, ...historyLogs];
      setHistoryLogs(updatedLogs);
      localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(updatedLogs));

      // Calculate updated criteria averages
      const totalCount = updatedLogs.length;
      const sumFluency = updatedLogs.reduce((acc, curr) => acc + curr.feedback.scores.fluency, 0);
      const sumLexical = updatedLogs.reduce((acc, curr) => acc + curr.feedback.scores.lexical, 0);
      const sumGrammar = updatedLogs.reduce((acc, curr) => acc + curr.feedback.scores.grammar, 0);
      const sumPronun = updatedLogs.reduce((acc, curr) => acc + curr.feedback.scores.pronunciation, 0);
      const sumOverall = updatedLogs.reduce((acc, curr) => acc + curr.feedback.scores.overall, 0);

      const calculatedStats: CumulativeStats = {
        totalTests: totalCount,
        avgFluency: sumFluency / totalCount,
        avgLexical: sumLexical / totalCount,
        avgGrammar: sumGrammar / totalCount,
        avgPronunciation: sumPronun / totalCount,
        avgOverall: sumOverall / totalCount,
        lastTestDate: Date.now(),
      };

      setStats(calculatedStats);
      localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(calculatedStats));

      triggerToast(
        `Grade Calculated! Band ${log.feedback.scores.overall} logged to your diagnostics profile.`,
        'success'
      );
    }
  };

  // Reset entire browser profile
  const handleResetData = () => {
    try {
      if (user) {
        triggerToast('Cloud tests cannot be cleared. Only local storage resets are supported.', 'info');
        return;
      }
      localStorage.removeItem(LOCAL_STATS_KEY);
      localStorage.removeItem(LOCAL_LOGS_KEY);
      setStats(defaultStats);
      setHistoryLogs([]);
      setActiveTab('exam');
      triggerToast('All IELTS scoring data and diagnostic transcripts was reset successfully.', 'info');
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestCompleted = () => {
    triggerToast('Outstanding performance! Your full IELTS Speaking evaluation sequence is complete.', 'success');
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 leading-normal flex flex-col justify-between">
      
      {/* Top Header Menu Navigation bar */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        overallBand={stats.totalTests > 0 ? stats.avgOverall : 0} 
      />

      {/* Main Workspace Frame container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'exam' && (
            <motion.section
              key="exam-layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              {user ? (
                <ExamRoom 
                  onFeedbackSaved={handleSaveFeedback} 
                  onTestCompleted={handleTestCompleted}
                />
              ) : (
                <AuthGate />
              )}
            </motion.section>
          )}

          {activeTab === 'strategy' && (
            <motion.section
              key="strategy-layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              <StrategyGuide onNavigateToOre={() => setActiveTab('ore')} />
            </motion.section>
          )}

          {activeTab === 'ore' && (
            <motion.section
              key="ore-layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              <OreSystemMaster />
            </motion.section>
          )}

          {activeTab === 'dashboard' && (
            <motion.section
              key="dashboard-layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              {user ? (
                <CumulativeDashboard 
                  stats={stats} 
                  historyLogs={historyLogs} 
                  onReset={handleResetData}
                />
              ) : (
                <AuthGate />
              )}
            </motion.section>
          )}

          {activeTab === 'admin' && (
            <motion.section
              key="admin-layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              <AdminHub />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Aesthetic Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} IELTS Speaking Simulate™. Built with academic evaluation heuristics and real-time AI metrics.
          </p>
          <div className="flex gap-4 text-[11px] font-medium text-slate-400">
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-500" /> Band 9 Rubric Standard
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> Active Feedback Synthesis
            </span>
          </div>
        </div>
      </footer>

      {/* Floating System Notification Toasts */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900 border border-slate-800 text-white shadow-xl shadow-slate-950/20 py-3.5 px-5 rounded-2xl max-w-sm"
          >
            {showNotification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <p className="text-xs font-semibold leading-normal">{showNotification.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
