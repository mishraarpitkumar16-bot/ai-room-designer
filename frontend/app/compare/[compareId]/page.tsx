"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getJobStatus, getResults, getProductsByJob } from "@/lib/api";
import { useRoomStore } from "@/store/useRoomStore";
import EditSummary from "@/components/EditSummary";
import CompareSummary from "@/components/CompareSummary";
import CompareProductMini from "@/components/CompareProductMini";
import BeforeAfterModal from "@/components/BeforeAfterModal";

export default function ComparePage({
  params
}: {
  params: { compareId: string };
}) {
  const { compareId } = params;

  const {
    compareJobs,
    updateCompareJob,
    originalImageUrl,
    editMode,
    editableRegions,
    roomType,
    selectedCompareStyles,
    compareWinnerJobId,
    setCompareWinnerJobId
  } = useRoomStore();

  const [error, setError] = useState<string | null>(null);
  const [modalImage, setModalImage] = useState<string | null>(null);

  useEffect(() => {
    if (!compareJobs.length) return;

    const interval = setInterval(async () => {
      try {
        for (const item of compareJobs) {
          const statusRes = await getJobStatus(item.job_id);

          updateCompareJob(item.job_id, {
            status: statusRes.job_status,
            progress: statusRes.progress
          });

          if (statusRes.job_status === "completed" && !item.image_url) {
            const resultRes = await getResults(item.job_id);
            const imageUrl = resultRes.results?.[0]?.image_url || null;

            let products: any[] = [];
            try {
              const productRes = await getProductsByJob(item.job_id);
              products = productRes.items || [];
            } catch (err) {
              console.error("Failed to fetch products for compare job", err);
            }

            updateCompareJob(item.job_id, {
              image_url: imageUrl,
              products
            });
          }
        }
      } catch (err) {
        console.error(err);
        setError("Failed to fetch compare jobs");
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [compareJobs, updateCompareJob]);

  const detectedRegions = useMemo(() => {
    const set = new Set<string>();
    compareJobs.forEach((job) => {
      (job.products || []).forEach((p: any) => set.add(p.region_label));
    });
    return Array.from(set);
  }, [compareJobs]);

  const appliedRegions = detectedRegions;

  return (
    <main className="container-page space-y-12 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-4xl font-bold font-['Outfit'] mb-3">Multi-Style Comparison</h2>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.2em]">Compare ID: {compareId}</p>
        </div>
        <Link href="/upload" className="btn-glass flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          New Comparison
        </Link>
      </div>

      <div className="grid lg:grid-cols-1 gap-8">
        <CompareSummary
          styles={selectedCompareStyles}
          roomType={roomType}
          editMode={editMode}
          requestedRegions={editableRegions}
        />

        <EditSummary
          editMode={editMode}
          requestedRegions={editableRegions}
          detectedRegions={detectedRegions}
          appliedRegions={appliedRegions}
        />
      </div>

      {error && (
        <div className="glass-card p-10 border-red-500/20 bg-red-500/5 text-center">
          <h3 className="text-xl font-bold text-red-400 mb-2">Comparison Failed</h3>
          <p className="text-slate-400">{error}</p>
        </div>
      )}

      <div className="grid xl:grid-cols-3 gap-8 animate-slide-up">
        {compareJobs.map((job) => {
          const isWinner = compareWinnerJobId === job.job_id;

          return (
            <div key={job.job_id} className={`glass-card card-3d overflow-hidden relative group transition-all duration-500 hover:shadow-3d-lg ${isWinner ? ' ring-2 ring-emerald-500 border-emerald-500/30 shadow-3d-lg' : 'shadow-3d-md hover:shadow-3d-lg'}`}>
              {isWinner && (
                <div className="absolute top-4 right-4 z-10 rounded-full bg-emerald-500 text-black text-[10px] font-bold px-3 py-1 uppercase tracking-widest shadow-lg shadow-emerald-500/20">
                  Winning Aesthetic
                </div>
              )}

              <div className="p-6 border-b border-white/5 bg-white/5">
                <h3 className="text-xl font-bold capitalize font-['Outfit'] tracking-tight">
                  {job.style_name.replaceAll("_", " ")}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <div className={`w-2 h-2 rounded-full ${job.status === 'completed' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500 animate-spin'}`} />
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                    {job.status} • {job.progress}%
                  </p>
                </div>
              </div>

              <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                {job.image_url ? (
                  <img
                    src={`/media/${job.image_url.replace(/\\/g, "/")}`}
                    alt={job.style_name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-4">
                    <svg className="w-12 h-12 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <span className="text-xs font-bold uppercase tracking-[0.2em]">Synthesizing...</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>

              <div className="p-6 space-y-6">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setCompareWinnerJobId(job.job_id)}
                    className={`flex-1 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
                      isWinner
                        ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                        : "bg-white/5 border border-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {isWinner ? "Selected" : "Select Winner"}
                  </button>

                  {originalImageUrl && job.image_url && (
                    <button
                      type="button"
                      onClick={() => setModalImage(job.image_url || null)}
                      className="btn-glass p-3 flex items-center justify-center aspect-square"
                      title="Compare with Original"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </button>
                  )}
                </div>

                <div className="pt-4 border-t border-white/5">
                  <CompareProductMini products={job.products || []} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {originalImageUrl && modalImage && (
        <BeforeAfterModal
          isOpen={!!modalImage}
          onClose={() => setModalImage(null)}
          beforeImage={originalImageUrl}
          afterImage={modalImage}
        />
      )}
    </main>
  );
}
