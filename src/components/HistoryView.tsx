import React from 'react';
import { HistoryEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HistoryViewProps {
  history: HistoryEntry[];
  onBack: () => void;
  onClear: () => void;
  onSelectEntry: (entry: HistoryEntry) => void;
  onDeleteEntry: (entryId: string) => void;
}

export function HistoryView({ history, onBack, onClear, onSelectEntry, onDeleteEntry }: HistoryViewProps) {
  const chartData = [...history].reverse().map(entry => ({
    date: format(new Date(entry.timestamp), 'MMM d'),
    score: entry.analysis.overallScore,
    fullDate: format(new Date(entry.timestamp), 'MMM d, yyyy h:mm a'),
  }));

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Check
        </button>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="flex items-center text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Clear History
          </button>
        )}
      </div>

      <div>
        <h2 className="text-3xl font-display font-medium text-gray-900 mb-2">Your Style Journey</h2>
        <p className="text-gray-500">Track your improvement over time.</p>
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">
          <p className="text-gray-500 text-lg">No fits checked yet. Go get judged!</p>
        </div>
      ) : (
        <>
          {history.length > 1 && (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Trend</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#9ca3af', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      domain={[0, 10]} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#9ca3af', fontSize: 12 }}
                      dx={-10}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ color: '#6b7280', marginBottom: '4px' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#111827" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#111827', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6, fill: '#111827', strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {history.map((entry, index) => (
                <motion.div 
                  layout
                  key={entry.id} 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm hover:shadow-md hover:border-gray-300 transition-all group flex flex-col relative"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEntry(entry.id);
                    }}
                    className="absolute top-6 left-6 z-10 p-2 bg-white/90 backdrop-blur-sm text-red-600 rounded-full shadow-sm border border-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div 
                    className="aspect-[4/5] relative rounded-2xl overflow-hidden bg-gray-100 mb-4 cursor-pointer"
                    onClick={() => onSelectEntry(entry)}
                  >
                    <img src={entry.imagePreview} alt="Outfit" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center border-2 border-white">
                      <span className="font-display font-bold text-gray-900">{entry.analysis.overallScore}</span>
                    </div>
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-medium rounded-full shadow-sm pl-10 group-hover:pl-2.5 transition-all">
                      {entry.vibe}
                    </div>
                  </div>
                  <div 
                    className="flex-grow flex flex-col cursor-pointer"
                    onClick={() => onSelectEntry(entry)}
                  >
                    <p className="text-sm text-gray-500 mb-2">{format(new Date(entry.timestamp), 'MMM d, yyyy')}</p>
                    <p className="text-gray-900 font-medium line-clamp-2 leading-snug mb-3">
                      {entry.analysis.positive}
                    </p>
                    
                    {entry.analysis.critiques && entry.analysis.critiques.length > 0 && (
                      <div className="mt-auto pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">To improve</p>
                        <p className="text-sm text-gray-700 line-clamp-2">{entry.analysis.critiques[0]}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </div>
  );
}
