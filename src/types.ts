export type Vibe =
  | "Casual"
  | "Errands"
  | "University"
  | "Work/Office"
  | "Date"
  | "Night Out"
  | "Party"
  | "Dinner"
  | "Concert"
  | "Festival"
  | "Interview"
  | "Wedding"
  | "Graduation"
  | "Church"
  | "Vacation"
  | "Beach"
  | "Brunch"
  | "Family"
  | "Outdoor"
  | "Look expensive"
  | "Creative"
  | "Photoshoot"
  | "Birthday"
  | "Workout"
  // Anything the user types in "Something else" — capped at 40 chars client-side.
  | (string & {});

export type VibeCategory =
  | "Everyday"
  | "Going out"
  | "Formal"
  | "Out & about"
  | "Statement";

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

/** Extra style context. Stored locally, sent with each analysis. */
export interface StylePrefs {
  climate: string;
  palette: string;
  modesty: string;
  skinTone: string;
}

export const DEFAULT_STYLE_PREFS: StylePrefs = {
  climate: "Not specified",
  palette: "No preference",
  modesty: "No preference",
  skinTone: "Not specified",
};

export interface UserProfile {
  email: string;
  createdAt: number;
  stylePreference?: string;
  gender?: string;
  bodyType?: string;
  budget?: string;
}
