import React, { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface PhotoCaptureProps {
  onPhotoCapture: (base64Image: string) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function PhotoCapture({ onPhotoCapture }: PhotoCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('That file is not an image. Try a JPG or PNG.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('That image is over 5MB. Try a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onPhotoCapture(event.target.result as string);
      } else {
        setError('Could not read that image. Try another.');
      }
    };
    reader.onerror = () => setError('Could not read that image. Try another.');
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full flex flex-col"
    >
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 bg-white border border-gray-200 rounded-full shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-xs font-medium text-gray-600 tracking-wide">
            AI outfit judgement · 13 occasions
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-display font-medium text-gray-900 mb-4 tracking-tight leading-[1.1]">
          Before they judge your outfit,
          <br className="hidden sm:block" /> we already did.
        </h1>
        <p className="text-gray-500 text-lg max-w-md mx-auto">
          Upload a fit, pick the occasion, get scored on colours, fit and shoes —
          plus what to fix.
        </p>
      </div>

      <div className="mt-10">
        <div
          className={`relative overflow-hidden group flex flex-col items-center justify-center p-10 md:p-14 border-2 border-dashed rounded-3xl transition-all duration-300 ease-in-out ${
            dragActive
              ? 'border-gray-900 bg-gray-50'
              : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50/50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            onChange={handleFileChange}
            ref={fileInputRef}
          />

          <div className="flex flex-col items-center justify-center text-center space-y-5">
            <motion.div
              whileHover={{ scale: 1.06 }}
              className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:bg-gray-900 group-hover:text-white transition-all duration-300 shadow-sm"
            >
              <Camera className="w-8 h-8" />
            </motion.div>
            <div className="space-y-2">
              <p className="text-xl font-medium text-gray-900">
                Tap to take a photo or upload
              </p>
              <p className="text-sm text-gray-500">JPG or PNG · max 5MB</p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative z-20 inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white text-sm font-medium rounded-full shadow-md hover:bg-gray-800 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Choose a photo
            </button>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center justify-center gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl px-4 py-3"
          >
            <X className="w-4 h-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto w-full">
        {[
          { icon: Zap, title: 'Brutally specific', body: 'Named critiques, not vague vibes.' },
          { icon: ShieldCheck, title: 'Private by default', body: 'Saved only to your account.' },
          { icon: Sparkles, title: 'Knows the occasion', body: 'Interview to night out.' },
        ].map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="flex items-start gap-3 p-4 bg-white/70 border border-gray-100 rounded-2xl"
          >
            <Icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-900">{title}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
        Photos are sent to Google&rsquo;s Gemini API for analysis. On the free tier,
        Google may use them to improve its products.
      </p>
    </motion.div>
  );
}
