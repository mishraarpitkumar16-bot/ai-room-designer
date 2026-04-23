'use client';

import { Check, Columns } from "lucide-react";

const STYLES = [
  { id: "modern_minimalist", label: "Modern Minimalist" },
  { id: "ivory_luxury", label: "Premium Ivory" },
  { id: "luxury", label: "Luxury" },
  { id: "scandinavian", label: "Scandinavian" },
  { id: "bohemian", label: "Bohemian" }
];

type Props = {
  selectedStyles: string[];
  onChange: (styles: string[]) => void;
};

export default function CompareStyleSelector({
  selectedStyles,
  onChange
}: Props) {
  const toggleStyle = (style: string) => {
    const exists = selectedStyles.includes(style);
    const next = exists
      ? selectedStyles.filter((s) => s !== style)
      : [...selectedStyles, style];

    onChange(next);
  };

  return (
    <div className="glass-card p-6 space-y-5 bg-indigo-500/5 border-indigo-500/10">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
          <Columns className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold">Multi-Style Comparison</h3>
          <p className="text-xs text-slate-500">Select 2-4 styles to generate in parallel.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {STYLES.map((style) => {
          const isSelected = selectedStyles.includes(style.id);
          return (
            <label
              key={style.id}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm cursor-pointer transition-all duration-300 group ${
                isSelected
                  ? "border-indigo-500/30 bg-indigo-500/10"
                  : "border-white/5 bg-slate-900/40 hover:border-white/10"
              }`}
            >
              <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-colors ${
                isSelected ? "bg-indigo-500 border-indigo-500" : "border-white/10 group-hover:border-white/20"
              }`}>
                {isSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={4} />}
              </div>
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleStyle(style.id)}
                className="hidden"
              />
              <span className={`font-semibold transition-colors ${isSelected ? "text-indigo-200" : "text-slate-400 group-hover:text-slate-200"}`}>
                {style.label}
              </span>
            </label>
          );
        })}
      </div>
      
      {selectedStyles.length > 0 && selectedStyles.length < 2 && (
        <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider animate-pulse">
          Select at least 1 more style for comparison
        </p>
      )}
    </div>
  );
}
