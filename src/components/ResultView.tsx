import React from 'react';
import { OutfitAnalysis, Vibe } from '../types';
import { RefreshCcw, AlertTriangle, CheckCircle2, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';

interface ResultViewProps {
  analysis: OutfitAnalysis;
  vibe: Vibe;
  imagePreview: string;
  onReset: () => void;
}

export function ResultView({ analysis, vibe, imagePreview, onReset }: ResultViewProps) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-50 border-green-100';
    if (score >= 6) return 'text-yellow-600 bg-yellow-50 border-yellow-100';
    return 'text-red-600 bg-red-50 border-red-100';
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
      <div className="w-full md:w-2/5 flex-shrink-0 sticky top-8">
        <div className="rounded-3xl overflow-hidden shadow-lg border border-gray-100 bg-white p-2">
          <div className="aspect-[3/4] relative rounded-2xl overflow-hidden bg-gray-100">
            <img src={imagePreview} alt="Outfit preview" className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-medium rounded-full shadow-sm">
                Vibe: {vibe}
              </span>
            </div>
            
            <div className="absolute bottom-4 left-4 right-4 text-center">
               <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/90 backdrop-blur-md shadow-xl border-4 border-white">
                 <span className="text-3xl font-display font-bold text-gray-900">{analysis.overallScore}</span>
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-3/5 space-y-8 py-4">
        <div>
          <h2 className="text-4xl font-display font-medium text-gray-900 mb-2 tracking-tight">The Verdict</h2>
          <p className="text-gray-500 text-lg">Don't take it personally.</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className={`flex flex-col items-center p-4 rounded-2xl border ${getScoreColor(analysis.colorsScore)}`}>
            <span className="text-sm font-medium opacity-80 mb-1">Colors</span>
            <span className="text-2xl font-bold">{analysis.colorsScore}/10</span>
          </div>
          <div className={`flex flex-col items-center p-4 rounded-2xl border ${getScoreColor(analysis.fitScore)}`}>
            <span className="text-sm font-medium opacity-80 mb-1">Fit</span>
            <span className="text-2xl font-bold">{analysis.fitScore}/10</span>
          </div>
          <div className={`flex flex-col items-center p-4 rounded-2xl border ${getScoreColor(analysis.shoesScore)}`}>
            <span className="text-sm font-medium opacity-80 mb-1">Shoes</span>
            <span className="text-2xl font-bold">{analysis.shoesScore}/10</span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-red-50/50 border border-red-100 rounded-3xl p-6 md:p-8">
            <h3 className="flex items-center text-red-800 font-medium text-lg mb-4">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Brutal Truths
            </h3>
            <ul className="space-y-4">
              {analysis.critiques.map((critique, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 mr-3 flex-shrink-0" />
                  <span className="text-red-900 leading-relaxed">{critique}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-green-50/50 border border-green-100 rounded-3xl p-6 md:p-8">
            <h3 className="flex items-center text-green-800 font-medium text-lg mb-4">
              <CheckCircle2 className="w-5 h-5 mr-2" />
              What's Working
            </h3>
            <p className="text-green-900 leading-relaxed">{analysis.positive}</p>
          </div>

          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-6 md:p-8">
              <h3 className="flex items-center text-blue-800 font-medium text-lg mb-4">
                <ShoppingBag className="w-5 h-5 mr-2" />
                Recommendations
              </h3>
              <ul className="space-y-4">
                {analysis.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 mr-3 flex-shrink-0" />
                    <span className="text-blue-900 leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            onClick={onReset}
            className="flex items-center justify-center w-full md:w-auto px-8 py-4 bg-gray-900 text-white font-medium rounded-full hover:bg-gray-800 transition-colors active:scale-95 shadow-md"
          >
            <RefreshCcw className="w-5 h-5 mr-2" />
            Check Another Fit
          </button>
        </div>
      </div>
    </div>
  );
}
