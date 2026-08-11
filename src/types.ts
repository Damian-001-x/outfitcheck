export type Vibe = 
  | "Date"
  | "University"
  | "Interview"
  | "Vacation"
  | "Party"
  | "Casual"
  | "Look expensive"
  | "Workout"
  | "Festival"
  | "Wedding"
  | "Errands"
  | "Night Out"
  | "Creative";

export interface OutfitAnalysis {
  overallScore: number;
  colorsScore: number;
  fitScore: number;
  shoesScore: number;
  critiques: string[];
  positive: string;
  recommendations?: string[];
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  vibe: Vibe;
  imagePreview: string;
  analysis: OutfitAnalysis;
}

export interface UserProfile {
  email: string;
  createdAt: number;
  stylePreference?: string;
  gender?: string;
  bodyType?: string;
  budget?: string;
}
