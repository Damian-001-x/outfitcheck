import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithRedirect,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { LogIn, LogOut, User, AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  user: any;
}

type AuthMode = 'login' | 'register';

function friendlyAuthError(code: string): string {
  if (code.includes('unauthorized-domain')) {
    return 'This site is not authorised in Firebase. Add outfitcheck-seven.vercel.app under Authentication → Settings → Authorized domains.';
  }
  if (code.includes('popup-blocked')) {
    return 'Your browser blocked a sign-in popup. Google sign-in should redirect instead; please try again.';
  }
  if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) {
    return 'The sign-in window closed before finishing. Try again.';
  }
  if (code.includes('operation-not-allowed')) {
    return 'This sign-in method is not enabled in Firebase Authentication settings.';
  }
  if (code.includes('email-already-in-use')) {
    return 'An account with this email already exists. Choose Log in instead.';
  }
  if (code.includes('weak-password')) {
    return 'Choose a password with at least 6 characters.';
  }
  if (code.includes('invalid-email')) {
    return 'Enter a valid email address.';
  }
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Email or password is incorrect. Check them and try again.';
  }
  if (code.includes('network-request-failed')) {
    return 'Network problem reaching Firebase. Check your connection and try again.';
  }
  return 'Authentication failed. Please try again.';
}

export function Auth({ user }: AuthProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const openMode = (nextMode: AuthMode) => {
    setError(null);
    setMode(nextMode);
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithRedirect(auth, new GoogleAuthProvider());
    } catch (e: any) {
      setError(friendlyAuthError(String(e?.code || e?.message || '')));
      setBusy(false);
    }
  };

  const handleEmailAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!mode) return;
    setError(null);
    setBusy(true);
    try {
      if (mode === 'register') {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const displayName = name.trim();
        if (displayName) await updateProfile(credential.user, { displayName });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      setMode(null);
      setPassword('');
    } catch (e: any) {
      setError(friendlyAuthError(String(e?.code || e?.message || '')));
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error('Logout failed', e);
    }
  };

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 text-sm text-gray-700 sm:flex">
          <User className="h-4 w-4" />
          <span>{user.displayName || user.email}</span>
        </div>
        <button onClick={handleLogout} className="flex items-center rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50">
          <LogOut className="mr-2 h-4 w-4" /> Log Out
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex items-center gap-2">
      <button onClick={() => openMode('login')} className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
        Log In
      </button>
      <button onClick={() => openMode('register')} className="flex items-center rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-gray-800">
        <LogIn className="mr-2 h-4 w-4" /> Register
      </button>

      <AnimatePresence>
        {mode && (
          <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setMode(null); }}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="auth-title" className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl" initial={{ y: 12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 8, scale: 0.98 }}>
              <button type="button" aria-label="Close" onClick={() => setMode(null)} className="absolute right-4 top-4 rounded-full p-2 text-gray-500 hover:bg-gray-100"><X className="h-4 w-4" /></button>
              <h2 id="auth-title" className="pr-8 text-2xl font-semibold tracking-tight text-gray-900">{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2>
              <p className="mt-1 text-sm text-gray-500">{mode === 'register' ? 'Save your style profile and outfit history.' : 'Sign in to access your saved outfits.'}</p>

              <button type="button" disabled={busy} onClick={handleGoogle} className="mt-5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-60">
                {busy ? 'Connecting…' : `${mode === 'register' ? 'Sign up' : 'Continue'} with Google`}
              </button>

              <div className="my-4 flex items-center gap-3 text-xs text-gray-400"><span className="h-px flex-1 bg-gray-200" />OR WITH EMAIL<span className="h-px flex-1 bg-gray-200" /></div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                {mode === 'register' && <label className="block text-sm font-medium text-gray-700">Name<input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-gray-500" placeholder="Your name" /></label>}
                <label className="block text-sm font-medium text-gray-700">Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-gray-500" placeholder="you@example.com" /></label>
                <label className="block text-sm font-medium text-gray-700">Password<input required type="password" minLength={6} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-gray-500" placeholder="At least 6 characters" /></label>
                {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
                <button type="submit" disabled={busy} className="w-full rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60">{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Log in with email'}</button>
              </form>

              <p className="mt-4 text-center text-sm text-gray-500">{mode === 'register' ? 'Already registered?' : 'New to OutfitCheck?'}{' '}
                <button type="button" onClick={() => openMode(mode === 'register' ? 'login' : 'register')} className="font-semibold text-gray-900 underline underline-offset-2">{mode === 'register' ? 'Log in' : 'Create an account'}</button>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
