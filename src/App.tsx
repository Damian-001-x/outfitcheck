import React, { useState, useEffect } from 'react';
import { PhotoCapture } from './components/PhotoCapture';
import { VibeSelector } from './components/VibeSelector';
import { ResultView } from './components/ResultView';
import { HistoryView } from './components/HistoryView';
import { Auth } from './components/Auth';
import { ProfileSettings } from './components/ProfileSettings';
import { OutfitAnalysis, Vibe, HistoryEntry, UserProfile, StylePrefs, DEFAULT_STYLE_PREFS } from './types';
import { Loader2, History, Settings } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, setDoc, getDocs, query, where, deleteDoc, getDoc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [vibe, setVibe] = useState<Vibe | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<OutfitAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [isRetryable, setIsRetryable] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [prefs, setPrefs] = useState<StylePrefs>(() => {
    try {
      const raw = localStorage.getItem('oc_style_prefs');
      return raw ? { ...DEFAULT_STYLE_PREFS, ...JSON.parse(raw) } : DEFAULT_STYLE_PREFS;
    } catch {
      return DEFAULT_STYLE_PREFS;
    }
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchHistory(currentUser.uid);
        await initUserProfile(currentUser);
      } else {
        setHistory([]);
        setProfile(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const initUserProfile = async (currentUser: User) => {
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        setProfile(userSnap.data() as UserProfile);
      } else {
        const newProfile: UserProfile = {
          email: currentUser.email || '',
          createdAt: Date.now(),
        };
        await setDoc(userRef, newProfile);
        setProfile(newProfile);
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, `users/${currentUser.uid}`);
    }
  };

  const handleUpdateProfile = async (updates: Partial<UserProfile>, nextPrefs?: StylePrefs) => {
    if (!user) return;
    try {
      if (nextPrefs) {
        setPrefs(nextPrefs);
        try { localStorage.setItem('oc_style_prefs', JSON.stringify(nextPrefs)); } catch { /* storage may be unavailable */ }
      }
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, updates);
      setProfile(prev => prev ? { ...prev, ...updates } : null);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
      throw e;
    }
  };

  const fetchHistory = async (userId: string) => {
    try {
      const q = query(
        collection(db, 'history'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      const entries: HistoryEntry[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        entries.push({
          id: docSnap.id,
          timestamp: data.timestamp,
          vibe: data.vibe,
          imagePreview: data.imagePreview,
          analysis: data.analysis,
        });
      });
      // Sort in memory by timestamp descending
      entries.sort((a, b) => b.timestamp - a.timestamp);
      setHistory(entries);
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'history');
    }
  };

  const saveToHistory = async (entry: HistoryEntry) => {
    if (!user) return; // Only save to cloud if logged in
    
    setHistory(prev => [entry, ...prev].slice(0, 50));
    
    try {
      await setDoc(doc(db, 'history', entry.id), {
        userId: user.uid,
        timestamp: entry.timestamp,
        vibe: entry.vibe,
        imagePreview: entry.imagePreview,
        analysis: entry.analysis
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `history/${entry.id}`);
    }
  };

  const handleClearHistory = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'history'),
        where('userId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const deletePromises = querySnapshot.docs.map(docSnap => 
        deleteDoc(doc(db, 'history', docSnap.id))
      );
      await Promise.all(deletePromises);
      setHistory([]);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, 'history');
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'history', entryId));
      setHistory(prev => prev.filter(entry => entry.id !== entryId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `history/${entryId}`);
    }
  };

  const handlePhotoCapture = (base64Image: string) => {
    setImage(base64Image);
  };

  const handleVibeSelect = async (selectedVibe: Vibe) => {
    setVibe(selectedVibe);
    setIsAnalyzing(true);
    setError(null);
    setIsRetryable(false);

    try {
      const response = await fetch('/api/analyze-outfit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          image, 
          vibe: selectedVibe,
          stylePreference: profile?.stylePreference,
          gender: profile?.gender,
          bodyType: profile?.bodyType,
          budget: profile?.budget,
          climate: prefs.climate,
          palette: prefs.palette,
          modesty: prefs.modesty,
          skinTone: prefs.skinTone
        }),
      });

      if (!response.ok) {
        // Surface what actually went wrong instead of a generic bounce.
        let detail = `Request failed (${response.status})`;
        try {
          const body = await response.json();
          if (body?.error) detail = body.error;
        } catch {
          // Non-JSON error body (e.g. a platform 404 page) — keep the status line.
        }
        throw new Error(detail);
      }

      const data = await response.json();
      setAnalysis(data);
      
      saveToHistory({
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        vibe: selectedVibe,
        imagePreview: image as string,
        analysis: data,
      });
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong. Try again.');
      // Keep the photo and vibe so the user can retry without re-uploading.
      setIsRetryable(true);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setVibe(null);
    setAnalysis(null);
    setError(null);
    setShowHistory(false);
  };
  
  const handleSelectHistoryEntry = (entry: HistoryEntry) => {
    setImage(entry.imagePreview);
    setVibe(entry.vibe);
    setAnalysis(entry.analysis);
    setShowHistory(false);
  };

  if (authLoading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF9F6] px-6 text-[#1A1A1A]" aria-live="polite" aria-busy="true">
        <div className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-rose-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-amber-100/60 blur-3xl" />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="relative w-full max-w-md rounded-[2rem] border border-white/80 bg-white/75 px-8 py-10 text-center shadow-[0_24px_80px_rgba(50,35,25,0.08)] backdrop-blur-xl sm:px-12">
          <motion.div animate={{ y: [0, -4, 0], rotate: [0, -3, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-900 text-3xl font-bold text-white shadow-lg shadow-gray-900/15" style={{ fontFamily: 'var(--font-display)' }}>O</motion.div>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-rose-700">Your style, in focus</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">Getting your closet ready</h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">A little honesty. A lot more confidence.</p>
          <div className="mt-8 flex items-center justify-center gap-3 text-xs font-medium text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin text-rose-700" />
            <span>Loading your OutfitCheck experience…</span>
          </div>
          <div className="mx-auto mt-7 h-px w-16 bg-gradient-to-r from-transparent via-rose-300 to-transparent" />
          <p className="mt-4 font-serif text-xs italic text-gray-400">Created by Teddy Nourish with love ♥</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] selection:bg-gray-200">
      <header className="w-full py-6 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
          <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
            <span className="text-white font-display font-bold text-lg">O</span>
          </div>
          <span className="text-xl font-display font-bold tracking-tight text-gray-900 hidden sm:inline-block">OutfitCheck</span>
        </div>
        
        <div className="flex items-center gap-3">
          {user && (
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
              title="Profile Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
          {!showHistory && user && (
            <button 
              onClick={() => setShowHistory(true)}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 transition-colors"
            >
              <History className="w-4 h-4 mr-2" />
              History
            </button>
          )}
          <Auth user={user} />
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center p-6 w-full max-w-6xl mx-auto">
        <AnimatePresence>
          {showSettings && user && (
            <ProfileSettings 
              user={user} 
              profile={profile} 
              prefs={prefs}
              onSave={handleUpdateProfile} 
              onClose={() => setShowSettings(false)} 
            />
          )}
        </AnimatePresence>
        
        <AnimatePresence mode="wait">
          {showHistory ? (
             <motion.div 
               key="history"
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: 20 }}
               transition={{ duration: 0.3 }}
               className="w-full"
             >
               <HistoryView 
                 history={history} 
                 onBack={() => setShowHistory(false)} 
                 onClear={handleClearHistory}
                 onSelectEntry={handleSelectHistoryEntry}
                 onDeleteEntry={handleDeleteEntry}
               />
             </motion.div>
          ) : (
            <motion.div 
              key="main-flow"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full flex flex-col items-center"
            >
              <AnimatePresence mode="wait">
                {!image && (
                  <motion.div 
                    key="capture"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="w-full max-w-2xl"
                  >
                    <PhotoCapture onPhotoCapture={handlePhotoCapture} />
                    {!user && (
                       <div className="mt-8 text-center bg-gray-50 border border-gray-100 p-4 rounded-xl text-sm text-gray-500">
                         Log in to save your history and track your style improvement over time.
                       </div>
                    )}
                  </motion.div>
                )}

                {image && !vibe && !isAnalyzing && (
                  <motion.div 
                    key="vibe"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="w-full"
                  >
                    <VibeSelector onSelect={handleVibeSelect} imagePreview={image} />
                  </motion.div>
                )}

                {isAnalyzing && (
                  <motion.div 
                    key="analyzing"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center justify-center space-y-6"
                  >
                    <div className="relative w-24 h-24">
                      <div className="absolute inset-0 border-4 border-gray-200 rounded-full" />
                      <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-2xl font-display font-medium text-gray-900 mb-2">Judging your fit…</h3>
                      <p className="text-gray-500">Preparing brutal honesty for a {vibe} vibe.</p>
                      <p className="text-sm text-gray-400 mt-3">This usually takes 10–45 seconds.</p>
                    </div>
                  </motion.div>
                )}

                {error && !isAnalyzing && (
                  <motion.div 
                    key="error"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-md p-6 bg-red-50 border border-red-100 rounded-2xl text-center"
                  >
                    <p className="text-red-800 font-medium mb-4">{error}</p>
                    <div className="flex items-center justify-center gap-3">
                      {isRetryable && vibe && (
                        <button
                          onClick={() => handleVibeSelect(vibe)}
                          className="px-6 py-2 bg-gray-900 text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
                        >
                          Retry same outfit
                        </button>
                      )}
                      <button
                        onClick={() => { setError(null); handleReset(); }}
                        className="px-6 py-2 bg-white text-gray-900 border border-gray-200 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
                      >
                        Start over
                      </button>
                    </div>
                  </motion.div>
                )}

                {analysis && vibe && image && (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full"
                  >
                    <ResultView 
                      analysis={analysis} 
                      vibe={vibe} 
                      imagePreview={image} 
                      onReset={handleReset} 
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Credit line */}
      <footer className="w-full px-6 pb-8 pt-4">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-gray-300" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-gray-500 text-center tracking-wide">
            <span className="font-display italic text-gray-600">Created by</span>{" "}
            <span className="font-semibold text-gray-800">Teddy Nourish</span>{" "}
            <span className="font-display italic text-gray-600">with love</span>{" "}
            <span className="text-rose-400" aria-label="love">♥</span>{" "}
            <span className="font-display italic text-gray-600">for those who have</span>{" "}
            <span className="font-medium text-gray-700">Trust issues</span>{" "}
            <span className="font-display italic text-gray-600">with their</span>{" "}
            <span className="font-medium text-gray-700">Closets</span>
          </p>
          <span className="h-px w-8 bg-gray-300" aria-hidden="true" />
        </div>
      </footer>
    </div>
  );
}
