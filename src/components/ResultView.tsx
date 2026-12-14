import React, { useState } from 'react';
import { OutfitAnalysis, Vibe } from '../types';
import { RefreshCcw, AlertTriangle, CheckCircle2, ShoppingBag, Share2, Copy, Check, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { useCountUp } from '../lib/useCountUp';

interface ResultViewProps {
  analysis: OutfitAnalysis;
  vibe: Vibe;
  imagePreview: string;
  onReset: () => void;
}

/** Wrap text to a max width on a canvas, returning the lines drawn. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (ctx.measureText(last + '…').width <= maxWidth + 20) lines[maxLines - 1] = last + '…';
  }
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Draw a shareable 1080x1350 verdict card and return it as a PNG blob. */
async function buildShareCard(analysis: OutfitAnalysis, vibe: Vibe, imagePreview: string): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, W, H);

  // Brand row
  ctx.fillStyle = '#111111';
  roundRect(ctx, 64, 56, 52, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px "Playfair Display", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('O', 90, 84);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 34px "Playfair Display", serif';
  ctx.fillText('OutfitCheck', 132, 84);
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('outfitcheck-seven.vercel.app', W - 64, 84);
  ctx.textAlign = 'left';

  // Photo (left)
  const px = 64, py = 152, pw = 560, ph = 720;
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 36);
  ctx.clip();
  try {
    const img = await loadImage(imagePreview);
    const scale = Math.max(pw / img.width, ph / img.height);
    const dw = img.width * scale, dh = img.height * scale;
    ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
  } catch {
    ctx.fillStyle = '#EEECE7';
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();

  // Vibe pill over photo
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  const vibeLabel = vibe;
  const pillW = ctx.measureText(vibeLabel).width + 44;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  roundRect(ctx, px + 24, py + 24, pillW, 50, 25);
  ctx.fill();
  ctx.fillStyle = '#111111';
  ctx.fillText(vibeLabel, px + 46, py + 50);

  // Right column
  const rx = 672;
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('V E R D I C T', rx, 200);

  // Big score ring
  const cx = rx + 130, cy = 380, R = 118;
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#E7E4DD';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  const frac = Math.max(0, Math.min(1, analysis.overallScore / 10));
  ctx.strokeStyle = '#111111';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  ctx.stroke();
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 96px "Playfair Display", serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(analysis.overallScore), cx, cy + 6);
  ctx.font = '22px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#9CA3AF';
  ctx.fillText('out of 10', cx, cy + 62);
  ctx.textAlign = 'left';

  // Sub-scores
  const subs: [string, number][] = [
    ['Colors', analysis.colorsScore],
    ['Fit', analysis.fitScore],
    ['Shoes', analysis.shoesScore],
  ];
  let sy = 560;
  for (const [label, score] of subs) {
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, rx, sy);
    ctx.fillStyle = '#111111';
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(score + '/10', W - 64, sy);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#E7E4DD';
    roundRect(ctx, rx, sy + 20, W - 64 - rx, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#111111';
    roundRect(ctx, rx, sy + 20, (W - 64 - rx) * Math.max(0, Math.min(1, score / 10)), 10, 5);
    ctx.fill();
    sy += 84;
  }

  // First critique
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 34px "Playfair Display", serif';
  ctx.fillText('The brutal truth', 64, 950);
  ctx.fillStyle = '#4B5563';
  ctx.font = '26px "Plus Jakarta Sans", sans-serif';
  const lines = wrapText(ctx, analysis.critiques[0] || '', W - 128, 3);
  let ty = 1004;
  for (const l of lines) {
    ctx.fillText(l, 64, ty);
    ty += 40;
  }

  // Footer
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Get your fit judged →', 64, H - 56);
  ctx.textAlign = 'right';
  ctx.font = 'italic 20px "Playfair Display", serif';
  ctx.fillText('Created by Teddy Nourish ♥', W - 64, H - 56);
  ctx.textAlign = 'left';

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create image'))), 'image/png');
  });
}

export function ResultView({ analysis, vibe, imagePreview, onReset }: ResultViewProps) {
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shownScore = useCountUp(analysis.overallScore);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-50 border-green-100';
    if (score >= 6) return 'text-yellow-600 bg-yellow-50 border-yellow-100';
    return 'text-red-600 bg-red-50 border-red-100';
  };

  const verdictText = () =>
    `OutfitCheck verdict — ${vibe} vibe\n` +
    `Overall: ${analysis.overallScore}/10 · Colors ${analysis.colorsScore} · Fit ${analysis.fitScore} · Shoes ${analysis.shoesScore}\n\n` +
    `Brutal truths:\n${analysis.critiques.map((c) => '• ' + c).join('\n')}\n\n` +
    `What's working: ${analysis.positive}` +
    (analysis.recommendations?.length
      ? `\n\nRecommendations:\n${analysis.recommendations.map((r) => '• ' + r).join('\n')}`
      : '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(verdictText());
      flash('Verdict copied to clipboard');
    } catch {
      flash('Could not copy — long-press to select instead');
    }
  };

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await buildShareCard(analysis, vibe, imagePreview);
      const file = new File([blob], 'outfitcheck-verdict.png', { type: 'image/png' });

      const nav: any = navigator;
      if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
        await nav.share({
          files: [file],
          title: 'OutfitCheck verdict',
          text: `My fit scored ${analysis.overallScore}/10 on OutfitCheck.`,
        });
      } else if (nav.share) {
        await nav.share({ title: 'OutfitCheck verdict', text: verdictText() });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'outfitcheck-verdict.png';
        a.click();
        URL.revokeObjectURL(url);
        flash('Card saved as an image');
      }
    } catch (e: any) {
      if (String(e?.name) !== 'AbortError') flash('Could not create the share card');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-8 lg:gap-12 items-start relative">
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm font-medium rounded-full shadow-xl"
        >
          {toast}
        </motion.div>
      )}

      <div className="w-full md:w-2/5 flex-shrink-0 md:sticky md:top-8">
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
                <span className="text-3xl font-display font-bold text-gray-900">{shownScore}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={handleShare}
            disabled={busy}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white text-sm font-medium rounded-full shadow-md hover:bg-gray-800 transition-colors disabled:opacity-60"
          >
            {busy ? 'Building…' : (<><Share2 className="w-4 h-4" /> Share card</>)}
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white text-gray-900 border border-gray-200 text-sm font-medium rounded-full shadow-sm hover:bg-gray-50 transition-colors"
          >
            <Copy className="w-4 h-4" /> Copy verdict
          </button>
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
