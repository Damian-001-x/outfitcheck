import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { signInWithRedirect, GoogleAuthProvider, signOut } from 'firebase/auth';
import { LogIn, LogOut, User, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  user: any;
}

/** Turn Firebase's error codes into something a human can act on. */
function friendlyAuthError(code: string): string {
  if (code.includes('unauthorized-domain')) {
    return 'Sign-in is blocked: this domain is not authorised in Firebase. Add outfitcheck-seven.vercel.app under Authentication → Settings → Authorized domains.';
  }
  if (code.includes('popup-blocked')) {
    return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.';
  }
  if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) {
    return 'Sign-in window closed before finishing. Try again.';
  }
  if (code.includes('operation-not-allowed')) {
    return 'Google sign-in is not enabled for this project. Enable it in Firebase → Authentication → Sign-in method.';
  }
  if (code.includes('network-request-failed')) {
    return 'Network problem reaching Firebase. Check your connection.';
  }
  return 'Sign-in failed. Please try again.';
}

export function Auth({ user }: AuthProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithRedirect(auth, provider);
    } catch (e: any) {
      const code = String(e?.code || e?.message || '');
      console.error('Login failed:', code);
      setError(friendlyAuthError(code));
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-700 hidden sm:flex">
          <User className="w-4 h-4" />
          <span>{user.displayName || user.email}</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Log Out
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={handleLogin}
        disabled={busy}
        className="flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-full shadow-sm hover:bg-gray-800 transition-colors disabled:opacity-60"
      >
        <LogIn className="w-4 h-4 mr-2" />
        {busy ? 'Connecting…' : 'Log In'}
      </button>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute right-0 mt-3 w-72 max-w-[85vw] z-50 p-4 bg-white border border-red-100 shadow-xl rounded-2xl"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-gray-900 leading-relaxed">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="mt-3 text-xs font-medium text-gray-500 hover:text-gray-900"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
