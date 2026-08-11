import React from 'react';
import { auth } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { LogIn, LogOut, User } from 'lucide-react';

interface AuthProps {
  user: any;
}

export function Auth({ user }: AuthProps) {
  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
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
    <button
      onClick={handleLogin}
      className="flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-full shadow-sm hover:bg-gray-800 transition-colors"
    >
      <LogIn className="w-4 h-4 mr-2" />
      Log In
    </button>
  );
}
