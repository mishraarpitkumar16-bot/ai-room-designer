'use client';

import { Check, Settings2, Sparkles, Layers, Zap, Brush } from "lucide-react";

const LABELS = [
  "sofa", "chair", "table", "coffee_table", 
  "bed", "lamp", "rug", "plant", 
  "wall_art", "storage", "decor", "curtain"
];

const PRESETS: Record<string, { labels: string[], icon: any }> = {
  full_redesign: { labels: LABELS, icon: Sparkles },
  furniture_only: { labels: ["sofa", "chair", "table", "coffee_table", "bed", "storage"], icon: Layers },
  decor_only: { labels: ["lamp", "rug", "plant", "wall_art", "decor", "curtain"], icon: Brush },
  lighting_only: { labels: ["lamp"], icon: Zap },
  custom: { labels: [], icon: Settings2 }
};

type Props = {
  editMode: string;
  editableRegions: string[];
  onEditModeChange: (mode: string) => void;
  onRegionsChange: (regions: string[]) => void;
};

export default function RegionSelector({
  editMode,
  editableRegions,
  onEditModeChange,
  onRegionsChange
}: Props) {
  const handlePreset = (mode: string) => {
    onEditModeChange(mode);
    if (mode !== "custom") {
      onRegionsChange(PRESETS[mode].labels);
    }
  };

  const toggleRegion = (label: string) => {
    const exists = editableRegions.includes(label);
    const next = exists
      ? editableRegions.filter((item) => item !== label)
      : [...editableRegions, label];

    onEditModeChange("custom");
    onRegionsChange(next);
  };

  return (
    <div className="glass-card p-8 space-y-8 bg-white/5 border-blue-500/10 transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-blue-400" />
            AI Masking Controls
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Specify which elements the AI should redesign or preserve.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([mode, data]) => {
          const Icon = data.icon;
          const isActive = editMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => handlePreset(mode)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                isActive
                  ? "border-blue-500/50 bg-blue-500/20 text-white shadow-lg shadow-blue-500/10"
                  : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-slate-500"}`} />
              {mode.replaceAll("_", " ")}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {LABELS.map((label) => {
          const isSelected = editableRegions.includes(label);
          return (
            <label
              key={label}
              className={`flex items-center gap-3 rounded-2xl border px-3 py-3 text-sm cursor-pointer transition-all duration-300 group ${
                isSelected
                  ? "border-blue-500/30 bg-blue-500/10"
                  : "border-white/5 bg-slate-900/40 hover:border-white/10 hover:bg-slate-900/60"
              }`}
            >
              <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-colors ${
                isSelected ? "bg-blue-500 border-blue-500" : "border-white/10 group-hover:border-white/20"
              }`}>
                {isSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={4} />}
              </div>
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleRegion(label)}
                className="hidden"
              />
              <span className={`capitalize font-medium transition-colors ${isSelected ? "text-blue-200" : "text-slate-400 group-hover:text-slate-200"}`}>
                {label.replaceAll("_", " ")}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
