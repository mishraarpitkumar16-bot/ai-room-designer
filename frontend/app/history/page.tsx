"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getHistory } from "@/lib/api";
import { HistoryItem } from "@/lib/types";
import HistoryGrid from "@/components/HistoryGrid";

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getHistory();
        setItems(data.items);
      } catch (err) {
        console.error(err);
        setError("Failed to load history");
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  return (
    <main className="container-page space-y-12 animate-fade-in">
      <div className="flex items-end justify-between border-b border-white/5 pb-10">
        <div>
          <h2 className="text-4xl font-bold font-['Outfit'] mb-3">Project History</h2>
          <p className="text-slate-400">
            Revisit and manage your previously generated AI room designs.
          </p>
        </div>
        <Link href="/upload" className="btn-premium py-2 px-6 text-sm">New Project</Link>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-80 animate-pulse bg-white/5" />
          ))}
        </div>
      )}

      {error && (
        <div className="glass-card p-12 border-red-500/20 bg-red-500/5 text-center">
          <h3 className="text-xl font-bold text-red-400 mb-2">Error Loading History</h3>
          <p className="text-slate-400">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="animate-slide-up">
          <HistoryGrid items={items} />
        </div>
      )}
    </main>
  );
}
