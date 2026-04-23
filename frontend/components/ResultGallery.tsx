import { useState } from "react";
import { ResultItem } from "@/lib/types";
import BeforeAfterModal from "./BeforeAfterModal";
import { BASE_MEDIA_URL } from '@/lib/api';

type Props = {
  results: ResultItem[];
  originalImageUrl?: string | null;
};

export default function ResultGallery({ results, originalImageUrl }: Props) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (results.length === 0) {
    return (
      <div className="card p-6 text-slate-400">
        No results available yet.
      </div>
    );
  }

  return (
    <>
      <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-8">
        {results.map((result) => (
          <div 
            key={result.result_id} 
            className="card overflow-hidden cursor-pointer group hover:border-blue-500/50 transition-all duration-300 shadow-xl hover:shadow-blue-500/20 bg-slate-900/40"
            onClick={() => setSelectedImage(result.image_url)}
          >
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-800/50">
              {/* BEFORE THUMBNAIL */}
              <div className="relative h-64 overflow-hidden border-r border-slate-700">
                <img
                  src={`${BASE_MEDIA_URL}/${originalImageUrl?.replace(/\\/g, "/")}`}
                  alt="Original"
                  className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-500"
                />
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-slate-400 uppercase tracking-widest border border-slate-700">
                  Before
                </div>
              </div>

              {/* AFTER THUMBNAIL */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={`${BASE_MEDIA_URL}/${result.image_url.replace(/\\/g, "/")}`}
                  alt="Redesigned"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 right-3 bg-blue-600/90 backdrop-blur-md px-2 py-1 rounded text-[10px] font-black text-white uppercase tracking-widest border border-blue-400 shadow-lg">
                  After
                </div>
              </div>

              {/* ZOOM OVERLAY */}
              <div className="absolute inset-x-0 bottom-[72px] h-12 bg-gradient-to-t from-blue-600/80 to-transparent opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                <span className="text-white text-xs font-bold flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
                  Detailed Comparison
                </span>
              </div>
            </div>

            <div className="p-4 flex justify-between items-center bg-slate-900/80 border-t border-slate-800">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Result ID</div>
                <div className="text-xs text-slate-400 font-mono">{result.result_id.slice(0, 18)}...</div>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Rank</div>
                <div className="text-lg font-black text-blue-400">
                   {((result.rank_score ?? 0.9) * 10).toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>


      <BeforeAfterModal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        beforeImage={originalImageUrl || ""}
        afterImage={selectedImage || ""}
      />
    </>
  );
}
