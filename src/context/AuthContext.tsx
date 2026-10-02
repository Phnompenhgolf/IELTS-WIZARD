import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  StudentUser, 
  getOrCreateStudentProfile,
  handleFirestoreError,
  OperationType 
} from '../lib/firebase';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { ExamTimeline, CurrentStage, UserProfileState } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  studentProfile: StudentUser | null;
  loading: boolean;
  isDemo: boolean;
  pastTests: any[];
  
  // User State Variables specified in IELTS Bot Spec
  userName: string;
  targetBand: number;
  examTimeline: ExamTimeline;
  completedTests: number;
  isSubscribed: boolean;
  currentStage: CurrentStage;

  // Actions
  updateUserState: (updates: Partial<UserProfileState>) => Promise<void>;
  setCurrentStage: (stage: CurrentStage) => void;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: () => Promise<void>;
  logout: () => Promise<void>;
  saveTestToFirebase: (testLog: { question: string; part: number; feedback: any }) => Promise<void>;
  upgradeToPremium: () => Promise<void>;
  confirmKhqrPayment: (transactionCode: string) => Promise<{ success: boolean; message: string }>;
}

const LOCAL_USER_STATE_KEY = 'ielts_bot_user_state_v1';

const defaultUserState: UserProfileState = {
  user_name: 'Dara Sophea',
  target_band: 7.0,
  exam_timeline: 'Moderate',
  completed_tests: 0,
  is_subscribed: false,
  current_stage: 'ONBOARDING'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [pastTests, setPastTests] = useState<any[]>([]);

  // User state variables
  const [userState, setUserState] = useState<UserProfileState>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_USER_STATE_KEY);
      if (saved) return { ...defaultUserState, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return defaultUserState;
  });

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_USER_STATE_KEY, JSON.stringify(userState));
    } catch {
      // ignore
    }
  }, [userState]);

  // Listen for Authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setIsDemo(false);
        setUser(currentUser);
        try {
          const profile = await getOrCreateStudentProfile(currentUser);
          setStudentProfile(profile);
          
          setUserState(prev => ({
            ...prev,
            user_name: profile.displayName || prev.user_name,
            completed_tests: profile.testCount,
            is_subscribed: profile.isSubscribed,
            current_stage: profile.testCount > 0 ? (profile.testCount >= 3 && !profile.isSubscribed ? 'PAYWALL' : 'TEST_PART1') : prev.current_stage
          }));

          await loadPastTestsForUser(currentUser.uid);
        } catch (err) {
          console.error("Failed loading backend profile context:", err);
        }
      } else {
        if (!isDemo) {
          setUser(null);
          setStudentProfile(null);
          setPastTests([]);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isDemo]);

  // Load diagnostic log history for authenticated user
  const loadPastTestsForUser = async (uid: string) => {
    const parentPath = `users/${uid}/tests`;
    try {
      const q = query(collection(db, parentPath), orderBy('timestamp', 'desc'));
      const querySnapshot = await getDocs(q);
      const tests: any[] = [];
      querySnapshot.forEach((doc) => {
        tests.push(doc.data());
      });
      setPastTests(tests);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, parentPath);
    }
  };

  const updateUserState = async (updates: Partial<UserProfileState>) => {
    setUserState(prev => {
      const next = { ...prev, ...updates };
      return next;
    });

    if (user && !isDemo) {
      try {
        const updatePayload: Record<string, any> = {
          updatedAt: Date.now()
        };
        if (updates.user_name) {
          updatePayload.displayName = updates.user_name;
        }
        if (typeof updates.completed_tests === 'number') {
          updatePayload.testCount = updates.completed_tests;
        }
        if (typeof updates.is_subscribed === 'boolean') {
          updatePayload.isSubscribed = updates.is_subscribed;
        }
        await updateDoc(doc(db, 'users', user.uid), updatePayload);
      } catch (err) {
        console.warn("Could not sync user profile state to Firestore:", err);
      }
    }
  };

  const setCurrentStage = (stage: CurrentStage) => {
    setUserState(prev => ({ ...prev, current_stage: stage }));
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Google Authentication flow cancelled or failed:", err);
      setLoading(false);
      throw err;
    }
  };

  const loginAsDemo = async () => {
    setLoading(true);
    setIsDemo(true);
    
    const demoUserUID = "demo_student_phnom_penh";
    const mockProfile: StudentUser = {
      uid: demoUserUID,
      email: "cambodia-student@ielts-diagnostic.kh",
      displayName: userState.user_name || "Dara Sophea",
      photoURL: "",
      testCount: userState.completed_tests,
      isSubscribed: userState.is_subscribed,
      updatedAt: Date.now()
    };

    setStudentProfile(mockProfile);
    
    setUser({
      uid: demoUserUID,
      email: mockProfile.email,
      displayName: mockProfile.displayName,
      photoURL: '',
      emailVerified: true,
      isAnonymous: true,
    } as any);

    setLoading(false);
  };

  const logout = async () => {
    setLoading(true);
    if (isDemo) {
      setIsDemo(false);
      setUser(null);
      setStudentProfile(null);
      setPastTests([]);
      setLoading(false);
    } else {
      await signOut(auth);
    }
  };

  const saveTestToFirebase = async (testLog: { question: string; part: number; feedback: any }) => {
    const isSubscribedActive = userState.is_subscribed || (studentProfile?.isSubscribed ?? false);
    const currentCompleted = userState.completed_tests;

    // Check quota limit: 3 free tests
    if (!isSubscribedActive && currentCompleted >= 3) {
      setUserState(prev => ({ ...prev, current_stage: 'PAYWALL' }));
      throw new Error("FREE_LIMIT_REACHED");
    }

    const testId = `test_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newTestRecord = {
      id: testId,
      userId: user?.uid || 'local_user',
      timestamp: Date.now(),
      question: testLog.question,
      part: testLog.part,
      feedback: testLog.feedback
    };

    const newCount = currentCompleted + 1;

    // Update user state variables
    setUserState(prev => ({
      ...prev,
      completed_tests: newCount,
      current_stage: newCount >= 3 && !isSubscribedActive ? 'PAYWALL' : 'EVALUATION'
    }));

    if (isDemo || !user) {
      if (studentProfile) {
        setStudentProfile(prev => prev ? {
          ...prev,
          testCount: newCount,
          updatedAt: Date.now()
        } : null);
      }
      setPastTests(prev => [newTestRecord, ...prev]);
      return;
    }

    const testDocPath = `users/${user.uid}/tests/${testId}`;

    try {
      await setDoc(doc(db, 'users', user.uid, 'tests', testId), newTestRecord);

      await updateDoc(doc(db, 'users', user.uid), {
        testCount: newCount,
        updatedAt: Date.now()
      });

      setStudentProfile(prev => prev ? {
        ...prev,
        testCount: newCount,
        updatedAt: Date.now()
      } : null);

      setPastTests(prev => [newTestRecord, ...prev]);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, testDocPath);
      throw error;
    }
  };

  const upgradeToPremium = async () => {
    setUserState(prev => ({
      ...prev,
      is_subscribed: true,
      current_stage: 'TEST_PART1'
    }));

    if (studentProfile) {
      setStudentProfile(prev => prev ? {
        ...prev,
        isSubscribed: true,
        updatedAt: Date.now()
      } : null);
    }

    if (!user || isDemo) return;

    const userDocPath = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isSubscribed: true,
        updatedAt: Date.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userDocPath);
      throw error;
    }
  };

  // Verify KHQR / ABA Pay transaction activation
  const confirmKhqrPayment = async (transactionCode: string) => {
    try {
      const res = await fetch('/api/verify-khqr-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionCode,
          studentName: userState.user_name,
          targetBand: userState.target_band,
          currentCompletedTests: userState.completed_tests
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Payment verification failed.");
      }

      await upgradeToPremium();
      return {
        success: true,
        message: data.message || `Payment verified! Your 10-test monthly pass is now active. Let's get to work on hitting Band ${userState.target_band}. Say 'START' for Test 4.`
      };
    } catch (err: any) {
      console.error("KHQR confirmation failure:", err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      studentProfile,
      loading,
      isDemo,
      pastTests,
      userName: userState.user_name,
      targetBand: userState.target_band,
      examTimeline: userState.exam_timeline,
      completedTests: userState.completed_tests,
      isSubscribed: userState.is_subscribed,
      currentStage: userState.current_stage,
      updateUserState,
      setCurrentStage,
      loginWithGoogle,
      loginAsDemo,
      logout,
      saveTestToFirebase,
      upgradeToPremium,
      confirmKhqrPayment
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be activated inside an AuthProvider wrapper.');
  }
  return context;
}
