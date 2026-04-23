"use client";

import { useMemo, useState } from "react";
import { BASE_MEDIA_URL } from '@/lib/api';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  beforeImage: string;
  afterImage: string;
};

function normalizeSrc(src: string) {
  if (src.startsWith("http")) return src;
  return `${BASE_MEDIA_URL}/${src.replace(/\\/g, "/")}`;
}

export default function BeforeAfterModal({
  isOpen,
  onClose,
  beforeImage,
  afterImage
}: Props) {
  const [position, setPosition] = useState(50);

  const beforeSrc = useMemo(() => normalizeSrc(beforeImage), [beforeImage]);
  const afterSrc = useMemo(() => normalizeSrc(afterImage), [afterImage]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
      <div className="relative w-full max-w-7xl h-full max-h-[90vh] rounded-3xl border border-slate-700 bg-slate-950/80 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md">
          <div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              ✨ Interactive Pro Comparison
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">Slide to compare original vs redesigned room</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-800 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center transition-all duration-300 border border-slate-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Comparison Area */}
        <div className="relative flex-1 group overflow-hidden bg-slate-900">
          <img
            src={beforeSrc}
            alt="Original"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
          
          {/* Label for Before (Original) - visible when slider is to the left */}
          <div className="absolute bottom-10 right-10 z-10 pointer-events-none animate-in fade-in slide-in-from-right-4 duration-500 delay-300">
            <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700 px-4 py-2 rounded-xl text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">
              Original Room
            </div>
          </div>

          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ width: `${position}%`, transition: 'none' }}
          >
            <img
              src={afterSrc}
              alt="Redesigned"
              className="absolute inset-0 w-[100vw] max-w-none h-full object-contain"
              style={{ width: 'calc(80rem - 4rem)' }} // Approximate max-w-7xl minus padding
            />
            {/* Label for After (AI) - visible when slider is to the right */}
            <div className="absolute bottom-10 left-10 z-10 pointer-events-none">
              <div className="bg-blue-600/80 backdrop-blur-md border border-blue-400 px-4 py-2 rounded-xl text-xs font-black text-white uppercase tracking-[0.2em] shadow-xl">
                AI Redesign
              </div>
            </div>
          </div>


          {/* Slider Line */}
          <div
            className="absolute inset-y-0 w-1 bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)] z-10 pointer-events-none"
            style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </div>
          </div>
          
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
          />
        </div>

        {/* Footer info */}
        <div className="px-8 py-4 bg-slate-900/80 text-xs text-slate-500 uppercase tracking-widest flex justify-between">
          <span>{position}% Redesign View</span>
          <span>Original &copy; Room Redesigner AI</span>
        </div>
      </div>
    </div>
  );
}
