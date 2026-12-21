import React, { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface PhotoCaptureProps {
  onPhotoCapture: (base64Image: string) => void;
}

const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 3.1 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'heif', 'gif', 'bmp']);
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif', 'image/gif', 'image/bmp', 'image/x-ms-bmp']);

function isHeic(file: File, extension: string) {
  return ['heic', 'heif'].includes(extension) || ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'].includes(file.type.toLowerCase());
}

async function decodeImage(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This browser cannot decode this image format.')); };
    image.src = url;
  });
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not convert this image.')), 'image/jpeg', quality);
  });
}

async function normalizeToJpeg(file: File, extension: string): Promise<Blob> {
  let source: Blob = file;
  if (isHeic(file, extension)) {
    const { default: heic2any } = await import('heic2any');
    const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
    source = Array.isArray(converted) ? converted[0] : converted;
  }

  const image = await decodeImage(source);
  const naturalWidth = image instanceof ImageBitmap ? image.width : image.naturalWidth;
  const naturalHeight = image instanceof ImageBitmap ? image.height : image.naturalHeight;
  if (!naturalWidth || !naturalHeight) throw new Error('The image has no readable dimensions.');

  let scale = Math.min(1, 1600 / Math.max(naturalWidth, naturalHeight));
  let result: Blob | null = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not process this image.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    result = await canvasBlob(canvas, [0.88, 0.8, 0.72, 0.66, 0.6][attempt]);
    if (result.size <= MAX_OUTPUT_BYTES) break;
    scale *= 0.82;
  }
  if (image instanceof ImageBitmap) image.close();
  if (!result || result.size > MAX_OUTPUT_BYTES) throw new Error('That photo is too detailed to process. Try a smaller image.');
  return result;
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the converted photo.'));
    reader.onerror = () => reject(new Error('Could not read the converted photo.'));
    reader.readAsDataURL(blob);
  });
}

export function PhotoCapture({ onPhotoCapture }: PhotoCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const processFile = async (file: File) => {
    setError(null);
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    if (!file.type.startsWith('image/') && !ACCEPTED_EXTENSIONS.has(extension)) {
      setError('That file format is not supported. Try JPG, PNG, WebP, AVIF, HEIC/HEIF, GIF, or BMP.');
      return;
    }
    if (!ACCEPTED_TYPES.has(file.type.toLowerCase()) && !ACCEPTED_EXTENSIONS.has(extension)) {
      setError('That image format is not supported. Try JPG, PNG, WebP, AVIF, HEIC/HEIF, GIF, or BMP.');
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setError('That photo is over 20 MB. Choose a smaller image.');
      return;
    }

    setProcessing(true);
    try {
      const jpeg = await normalizeToJpeg(file, extension);
      onPhotoCapture(await readAsDataUrl(jpeg));
    } catch (e) {
      console.error('Image conversion failed:', e);
      setError(isHeic(file, extension)
        ? 'Could not convert this HEIC/HEIF photo. Try exporting it as JPG and upload again.'
        : 'Could not process that image. Try another photo or save it as JPG.');
    } finally {
      setProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processFile(e.target.files[0]);
    e.target.value = '';
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full flex flex-col">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 bg-white border border-gray-200 rounded-full shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-xs font-medium text-gray-600 tracking-wide">AI outfit judgement · 24 occasions</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-medium text-gray-900 mb-4 tracking-tight leading-[1.1]">Before they judge your outfit,<br className="hidden sm:block" /> we already did.</h1>
        <p className="text-gray-500 text-lg max-w-md mx-auto">Upload a fit, pick the occasion, get scored on colours, fit and shoes — plus what to fix.</p>
      </div>

      <div className="mt-10">
        <div className={`relative overflow-hidden group flex flex-col items-center justify-center p-10 md:p-14 border-2 border-dashed rounded-3xl transition-all duration-300 ease-in-out ${dragActive ? 'border-gray-900 bg-gray-50' : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50/50'}`} onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,image/gif,image/bmp,.heic,.heif,.avif,.webp,.gif,.bmp" className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" onChange={handleFileChange} ref={fileInputRef} disabled={processing} />
          <div className="flex flex-col items-center justify-center space-y-5 text-center">
            <motion.div whileHover={{ scale: 1.06 }} className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-gray-600 shadow-sm transition-all duration-300 group-hover:bg-gray-900 group-hover:text-white"><Camera className="h-8 w-8" /></motion.div>
            <div className="space-y-2">
              <p className="text-xl font-medium text-gray-900">{processing ? 'Preparing your photo…' : 'Tap to take a photo or upload'}</p>
              <p className="text-sm text-gray-500">JPG, PNG, WebP, AVIF, HEIC/HEIF, GIF or BMP · max 20 MB</p>
              <p className="text-xs text-gray-400">Photos are optimized and converted to JPEG on your device.</p>
            </div>
            <button type="button" disabled={processing} onClick={() => fileInputRef.current?.click()} className="relative z-20 inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white shadow-md transition-colors hover:bg-gray-800 disabled:opacity-60">
              <Upload className="h-4 w-4" />{processing ? 'Preparing…' : 'Choose a photo'}
            </button>
          </div>
        </div>
        {error && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"><X className="h-4 w-4 flex-shrink-0" />{error}</motion.div>}
      </div>

      <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 mx-auto sm:grid-cols-3">
        {[
          { icon: Zap, title: 'Brutally specific', body: 'Named critiques, not vague vibes.' },
          { icon: ShieldCheck, title: 'Private by default', body: 'Saved only to your account.' },
          { icon: Sparkles, title: 'Knows the occasion', body: 'Interview to night out.' },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-white/70 p-4">
            <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
            <div><p className="text-sm font-medium text-gray-900">{title}</p><p className="mt-0.5 text-xs leading-relaxed text-gray-500">{body}</p></div>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-gray-400">Photos are sent to Google&rsquo;s Gemini API for analysis. On the free tier, Google may use them to improve its products.</p>
    </motion.div>
  );
}
