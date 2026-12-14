import React, { useState } from 'react';
import { UserProfile, StylePrefs, DEFAULT_STYLE_PREFS } from '../types';
import { Save, User, X } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { motion } from 'motion/react';

interface ProfileSettingsProps {
  user: FirebaseUser;
  profile: UserProfile | null;
  prefs: StylePrefs;
  onSave: (updates: Partial<UserProfile>, prefs: StylePrefs) => Promise<void>;
  onClose: () => void;
}

const STYLE_OPTIONS = [
  "Streetwear", "Minimalist", "Smart Casual", "Old Money", "Y2K", "Vintage",
  "Athleisure", "Preppy", "Goth / Grunge", "Techwear", "Cottagecore",
  "Afro-futurism", "Tailored / Sartorial", "Boho", "Gorpcore", "Anything goes",
];

const GENDER_OPTIONS = ["Masculine", "Feminine", "Androgynous", "Not specified"];

const BODY_TYPE_OPTIONS = [
  "Athletic", "Slim", "Average", "Curvy", "Plus Size", "Petite", "Tall", "Not specified",
];

const BUDGET_OPTIONS = [
  "$ (Thrift / Fast Fashion)", "$$ (Mid-range)", "$$$ (Designer / High-end)", "Not specified",
];

const CLIMATE_OPTIONS = [
  "Hot / tropical", "Warm", "Mild / temperate", "Cold", "Rainy season", "Not specified",
];

const PALETTE_OPTIONS = [
  "No preference", "Neutrals (black, white, grey, beige)", "Earth tones", "Monochrome",
  "Bold & bright", "Pastels", "Jewel tones", "Avoid dark colours",
];

const MODESTY_OPTIONS = [
  "No preference", "Modest — covered shoulders & knees", "Full coverage", "Modest — Hijab-friendly",
];

const SKIN_TONE_OPTIONS = ["Not specified", "Deep", "Dark", "Medium", "Olive", "Light", "Fair"];

function Select({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-900">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

export function ProfileSettings({ user, profile, prefs, onSave, onClose }: ProfileSettingsProps) {
  const [stylePreference, setStylePreference] = useState(profile?.stylePreference || "Anything goes");
  const [gender, setGender] = useState(profile?.gender || "Not specified");
  const [bodyType, setBodyType] = useState(profile?.bodyType || "Not specified");
  const [budget, setBudget] = useState(profile?.budget || "Not specified");
  const [climate, setClimate] = useState(prefs?.climate || DEFAULT_STYLE_PREFS.climate);
  const [palette, setPalette] = useState(prefs?.palette || DEFAULT_STYLE_PREFS.palette);
  const [modesty, setModesty] = useState(prefs?.modesty || DEFAULT_STYLE_PREFS.modesty);
  const [skinTone, setSkinTone] = useState(prefs?.skinTone || DEFAULT_STYLE_PREFS.skinTone);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(
        { stylePreference, gender, bodyType, budget },
        { climate, palette, modesty, skinTone }
      );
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
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-2xl font-display font-medium text-gray-900 flex items-center">
            <User className="w-6 h-6 mr-2" />
            Style Profile
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900">Email Address</label>
            <input
              type="text"
              disabled
              value={user.email || ''}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">
              Fit & build
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Select label="Your Target Aesthetic" value={stylePreference} onChange={setStylePreference} options={STYLE_OPTIONS} />
              <Select label="Fit Category" value={gender} onChange={setGender} options={GENDER_OPTIONS} />
              <Select label="Body Type" value={bodyType} onChange={setBodyType} options={BODY_TYPE_OPTIONS} />
              <Select label="Budget for Recs" value={budget} onChange={setBudget} options={BUDGET_OPTIONS} />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">
              Style preferences
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Select label="Climate" value={climate} onChange={setClimate} options={CLIMATE_OPTIONS} />
              <Select label="Colour palette" value={palette} onChange={setPalette} options={PALETTE_OPTIONS} />
              <Select label="Modesty" value={modesty} onChange={setModesty} options={MODESTY_OPTIONS} />
              <Select label="Skin tone" value={skinTone} onChange={setSkinTone} options={SKIN_TONE_OPTIONS} />
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed">
            Style preferences are stored on this device only and sent with each analysis as
            context for the judge. Fit & build details are saved to your account.
          </p>
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end flex-shrink-0">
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
            {isSaving ? 'Saving...' : (<><Save className="w-4 h-4 mr-2" />Save Preferences</>)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
