import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Save, User, X } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileSettingsProps {
  user: FirebaseUser;
  profile: UserProfile | null;
  onSave: (updates: Partial<UserProfile>) => Promise<void>;
  onClose: () => void;
}

const STYLE_OPTIONS = [
  "Streetwear",
  "Minimalist",
  "Y2K",
  "Smart Casual",
  "Vintage",
  "Athleisure",
  "Preppy",
  "Goth / Grunge",
  "Old Money",
  "Techwear",
  "Anything goes"
];

const GENDER_OPTIONS = [
  "Masculine",
  "Feminine",
  "Androgynous",
  "Not specified"
];

const BODY_TYPE_OPTIONS = [
  "Athletic",
  "Slim",
  "Average",
  "Curvy",
  "Plus Size",
  "Not specified"
];

const BUDGET_OPTIONS = [
  "$ (Thrift / Fast Fashion)",
  "$$ (Mid-range)",
  "$$$ (Designer / High-end)",
  "Not specified"
];

export function ProfileSettings({ user, profile, onSave, onClose }: ProfileSettingsProps) {
  const [stylePreference, setStylePreference] = useState(profile?.stylePreference || "Anything goes");
  const [gender, setGender] = useState(profile?.gender || "Not specified");
  const [bodyType, setBodyType] = useState(profile?.bodyType || "Not specified");
  const [budget, setBudget] = useState(profile?.budget || "Not specified");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave({ stylePreference, gender, bodyType, budget });
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-2xl font-display font-medium text-gray-900 flex items-center">
            <User className="w-6 h-6 mr-2" />
            Profile Settings
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900">Email Address</label>
            <input 
              type="text" 
              disabled 
              value={user.email || ''} 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-900">Your Target Aesthetic</label>
              <select
                value={stylePreference}
                onChange={(e) => setStylePreference(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
              >
                {STYLE_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-900">Fit Category</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
              >
                {GENDER_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-900">Body Type</label>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
              >
                {BODY_TYPE_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-900">Budget for Recs</label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
              >
                {BUDGET_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 mr-4 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center px-6 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Preferences
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
