import React, { useState } from 'react';
import { Vibe, VibeCategory } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import {
  GlassWater, GraduationCap, Briefcase, Palmtree, PartyPopper, Coffee, Gem,
  Dumbbell, Music, Heart, ShoppingCart, Moon, Sparkles, UtensilsCrossed,
  Waves, Sun, Users, Mountain, Camera, Cake, Church, Mic2, ArrowRight,
} from 'lucide-react';

interface VibeSelectorProps {
  onSelect: (vibe: Vibe) => void;
  imagePreview: string;
}

const CATEGORIES: { name: VibeCategory; vibes: { id: Vibe; icon: React.ReactNode; label: string }[] }[] = [
  {
    name: 'Everyday',
    vibes: [
      { id: 'Casual', icon: <Coffee className="w-5 h-5" />, label: 'Casual' },
      { id: 'Errands', icon: <ShoppingCart className="w-5 h-5" />, label: 'Errands' },
      { id: 'University', icon: <GraduationCap className="w-5 h-5" />, label: 'University' },
      { id: 'Work/Office', icon: <Briefcase className="w-5 h-5" />, label: 'Work / Office' },
      { id: 'Workout', icon: <Dumbbell className="w-5 h-5" />, label: 'Workout' },
    ],
  },
  {
    name: 'Going out',
    vibes: [
      { id: 'Date', icon: <GlassWater className="w-5 h-5" />, label: 'Date' },
      { id: 'Night Out', icon: <Moon className="w-5 h-5" />, label: 'Night Out' },
      { id: 'Party', icon: <PartyPopper className="w-5 h-5" />, label: 'Party' },
      { id: 'Dinner', icon: <UtensilsCrossed className="w-5 h-5" />, label: 'Dinner' },
      { id: 'Concert', icon: <Mic2 className="w-5 h-5" />, label: 'Concert' },
      { id: 'Brunch', icon: <Sun className="w-5 h-5" />, label: 'Brunch' },
    ],
  },
  {
    name: 'Formal',
    vibes: [
      { id: 'Interview', icon: <Briefcase className="w-5 h-5" />, label: 'Interview' },
      { id: 'Wedding', icon: <Heart className="w-5 h-5" />, label: 'Wedding' },
      { id: 'Graduation', icon: <GraduationCap className="w-5 h-5" />, label: 'Graduation' },
      { id: 'Church', icon: <Church className="w-5 h-5" />, label: 'Church' },
      { id: 'Family', icon: <Users className="w-5 h-5" />, label: 'Family Event' },
    ],
  },
  {
    name: 'Out & about',
    vibes: [
      { id: 'Vacation', icon: <Palmtree className="w-5 h-5" />, label: 'Vacation' },
      { id: 'Beach', icon: <Waves className="w-5 h-5" />, label: 'Beach' },
      { id: 'Festival', icon: <Music className="w-5 h-5" />, label: 'Festival' },
      { id: 'Outdoor', icon: <Mountain className="w-5 h-5" />, label: 'Outdoor' },
    ],
  },
  {
    name: 'Statement',
    vibes: [
      { id: 'Look expensive', icon: <Gem className="w-5 h-5" />, label: 'Look Expensive' },
      { id: 'Creative', icon: <Sparkles className="w-5 h-5" />, label: 'Creative' },
      { id: 'Photoshoot', icon: <Camera className="w-5 h-5" />, label: 'Photoshoot' },
      { id: 'Birthday', icon: <Cake className="w-5 h-5" />, label: 'Birthday' },
    ],
  },
];

const MAX_CUSTOM = 40;

export function VibeSelector({ onSelect, imagePreview }: VibeSelectorProps) {
  const [custom, setCustom] = useState('');

  const submitCustom = () => {
    const value = custom.trim().slice(0, MAX_CUSTOM);
    if (value.length >= 2) onSelect(value);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="w-full flex flex-col items-center"
    >
      <div className="w-full max-w-sm mx-auto mb-8 overflow-hidden rounded-2xl shadow-sm border border-gray-100 bg-white p-2">
        <div className="aspect-[3/4] relative rounded-xl overflow-hidden bg-gray-100">
          <img src={imagePreview} alt="Outfit preview" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-medium text-gray-900 mb-2">What's the occasion?</h2>
        <p className="text-gray-500">We'll judge you accordingly.</p>
      </div>

      <div className="w-full max-w-4xl space-y-8">
        {CATEGORIES.map((category, ci) => (
          <div key={category.name}>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
              {category.name}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {category.vibes.map((vibe, index) => (
                <motion.button
                  key={vibe.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (ci * 5 + index) * 0.03 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelect(vibe.id)}
                  className="flex flex-col items-center justify-center p-4 bg-white border border-gray-200 rounded-2xl hover:border-gray-900 hover:shadow-sm transition-colors duration-200 group"
                >
                  <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 mb-3 group-hover:bg-gray-900 group-hover:text-white transition-colors duration-200">
                    {vibe.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-800 group-hover:text-gray-900 text-center">
                    {vibe.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        ))}

        {/* Something else — free text */}
        <div className="pt-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
            Something else
          </p>
          <div className="flex gap-2">
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value.slice(0, MAX_CUSTOM))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitCustom();
              }}
              placeholder="e.g. First day at a new job, match day…"
              maxLength={MAX_CUSTOM}
              className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none"
            />
            <button
              onClick={submitCustom}
              disabled={custom.trim().length < 2}
              className="flex items-center gap-2 px-5 py-3 bg-gray-900 text-white text-sm font-medium rounded-2xl hover:bg-gray-800 transition-colors disabled:opacity-40"
            >
              Judge it
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <AnimatePresence>
            {custom.length >= MAX_CUSTOM && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 text-xs text-gray-400"
              >
                {MAX_CUSTOM} character limit reached.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
