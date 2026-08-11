import React, { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { motion } from 'motion/react';

interface PhotoCaptureProps {
  onPhotoCapture: (base64Image: string) => void;
}

export function PhotoCapture({ onPhotoCapture }: PhotoCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onPhotoCapture(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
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
      className="w-full flex flex-col gap-6"
    >
      <div className="text-center mb-4">
        <h2 className="text-3xl md:text-4xl font-display font-medium text-gray-900 mb-3 tracking-tight">Upload your outfit</h2>
        <p className="text-gray-500 text-lg">Before they judge your outfit, we already did.</p>
      </div>

      <div 
        className={`relative overflow-hidden group flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl transition-all duration-300 ease-in-out ${dragActive ? 'border-gray-900 bg-gray-50' : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50/50'}`}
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
        
        <div className="flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:scale-110 group-hover:bg-gray-900 group-hover:text-white transition-all duration-300 shadow-sm">
            <Camera className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <p className="text-xl font-medium text-gray-900">Tap to take a photo or upload</p>
            <p className="text-sm text-gray-500">Supports JPG, PNG (Max 5MB)</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
