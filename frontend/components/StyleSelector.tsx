'use client';

import { Check } from "lucide-react";

type Props = {
  value: string;
  onChange: (style: string) => void;
};

const styles = [
  { id: "modern_minimalist", label: "Modern Minimalist", desc: "Clean lines & neutral tones" },
  { id: "ivory_luxury", label: "Premium Ivory", desc: "Gold accents & soft creams" },
  { id: "luxury", label: "Luxury", desc: "Rich textures & deep colors" },
  { id: "scandinavian", label: "Scandinavian", desc: "Light wood & functional design" },
  { id: "bohemian", label: "Bohemian", desc: "Eclectic patterns & natural vibe" }
];

export default function StyleSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {styles.map((style) => {
        const isActive = value === style.id;
        return (
          <button
            key={style.id}
            onClick={() => onChange(style.id)}
            className={`glass-card p-5 text-left transition-all duration-300 relative group overflow-hidden ${
              isActive 
                ? "border-blue-500 bg-blue-500/10" 
                : "border-white/5 hover:border-white/10 hover:bg-white/5"
            }`}
          >
            {isActive && (
              <div className="absolute top-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center animate-fade-in">
                <Check className="w-4 h-4 text-white" strokeWidth={3} />
              </div>
            )}
            <div className={`font-bold transition-colors ${isActive ? "text-blue-400" : "text-white group-hover:text-blue-200"}`}>
              {style.label}
            </div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">
              {style.desc}
            </div>
            
            <div className={`absolute bottom-0 left-0 h-1 bg-blue-500 transition-all duration-500 ${isActive ? "w-full" : "w-0"}`} />
          </button>
        );
      })}
    </div>
  );
}
