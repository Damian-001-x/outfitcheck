import React from 'react';
import { Vibe } from '../types';
import { motion } from 'motion/react';
import { 
  GlassWater, 
  GraduationCap, 
  Briefcase, 
  Palmtree, 
  PartyPopper, 
  Coffee, 
  Gem,
  Dumbbell,
  Music,
  Heart,
  ShoppingCart,
  Moon,
  Sparkles
} from 'lucide-react';

interface VibeSelectorProps {
  onSelect: (vibe: Vibe) => void;
  imagePreview: string;
}

const vibes: { id: Vibe; icon: React.ReactNode; label: string }[] = [
  { id: 'Date', icon: <GlassWater className="w-5 h-5" />, label: 'Date' },
  { id: 'University', icon: <GraduationCap className="w-5 h-5" />, label: 'University' },
  { id: 'Interview', icon: <Briefcase className="w-5 h-5" />, label: 'Interview' },
  { id: 'Vacation', icon: <Palmtree className="w-5 h-5" />, label: 'Vacation' },
  { id: 'Party', icon: <PartyPopper className="w-5 h-5" />, label: 'Party' },
  { id: 'Casual', icon: <Coffee className="w-5 h-5" />, label: 'Casual' },
  { id: 'Look expensive', icon: <Gem className="w-5 h-5" />, label: 'Look Expensive' },
  { id: 'Workout', icon: <Dumbbell className="w-5 h-5" />, label: 'Workout' },
  { id: 'Festival', icon: <Music className="w-5 h-5" />, label: 'Festival' },
  { id: 'Wedding', icon: <Heart className="w-5 h-5" />, label: 'Wedding' },
  { id: 'Errands', icon: <ShoppingCart className="w-5 h-5" />, label: 'Errands' },
  { id: 'Night Out', icon: <Moon className="w-5 h-5" />, label: 'Night Out' },
  { id: 'Creative', icon: <Sparkles className="w-5 h-5" />, label: 'Creative' },
];

export function VibeSelector({ onSelect, imagePreview }: VibeSelectorProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="w-full flex flex-col items-center"
    >
      <div className="w-full max-w-sm mx-auto mb-10 overflow-hidden rounded-2xl shadow-sm border border-gray-100 bg-white p-2">
        <div className="aspect-[3/4] relative rounded-xl overflow-hidden bg-gray-100">
          <img src={imagePreview} alt="Outfit preview" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-medium text-gray-900 mb-2">What's the occasion?</h2>
        <p className="text-gray-500">We'll judge you accordingly.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full max-w-4xl mx-auto">
        {vibes.map((vibe, index) => (
          <motion.button
            key={vibe.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(vibe.id)}
            className="flex flex-col items-center justify-center p-4 bg-white border border-gray-200 rounded-2xl hover:border-gray-900 hover:shadow-sm transition-colors duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 mb-3 group-hover:bg-gray-900 group-hover:text-white transition-colors duration-200">
              {vibe.icon}
            </div>
            <span className="text-sm font-medium text-gray-800 group-hover:text-gray-900 text-center">{vibe.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
