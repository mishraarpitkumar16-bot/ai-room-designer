"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getJobStatus, getResults, getProductsByJob } from "@/lib/api";
import { useRoomStore } from "@/store/useRoomStore";
import ProgressCard from "@/components/ProgressCard";
import ResultGallery from "@/components/ResultGallery";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import ProductRecommendations from "@/components/ProductRecommendations";
import EditSummary from "@/components/EditSummary";

export default function ResultPage({
  params
}: {
  params: { jobId: string };
}) {
  const { jobId } = params;

  const {
    status,
    progress,
    results,
    products,
    editSummary,
    originalImageUrl,
    editMode,
    editableRegions,
    setProgressData,
    setResults,
    setProducts,
    setEditSummary
  } = useRoomStore();

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const pollJob = async () => {
      try {
        const job = await getJobStatus(jobId);
        setProgressData(job.job_status, job.progress);
        
        if (job.edit_summary) {
          setEditSummary(job.edit_summary);
        }

        if (job.job_status === "completed") {
          const data = await getResults(jobId);
          setResults(data.results);
          if (data.edit_summary) {
            setEditSummary(data.edit_summary);
          }

          try {

            const productData = await getProductsByJob(jobId);
            setProducts(productData.items);
          } catch (err) {
            console.error("Products fetch failed", err);
          }

          clearInterval(interval);
        }

        if (job.job_status === "failed") {
          setError(job.error_message || "Generation failed");
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to poll job status");
        clearInterval(interval);
      }
    };

    pollJob();
    interval = setInterval(pollJob, 2000);

    return () => clearInterval(interval);
  }, [jobId, setProgressData, setResults, setProducts]);

  return (
    <main className="container-page space-y-12 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-4xl font-bold font-['Outfit'] mb-3">Generation Results</h2>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.2em]">Job ID: {jobId}</p>
        </div>
        <Link href="/upload" className="btn-glass flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          New Redesign
        </Link>
      </div>

      {status !== "completed" && !error && (
        <div className="max-w-2xl mx-auto">
          <ProgressCard status={status} progress={progress} />
        </div>
      )}

      {error && (
        <div className="glass-card p-10 border-red-500/20 bg-red-500/5 text-center">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h3 className="text-xl font-bold text-red-400 mb-2">Generation Failed</h3>
          <p className="text-slate-400 max-w-sm mx-auto">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-premium mt-8 px-10">Try Again</button>
        </div>
      )}

      {status === "completed" && (
        <div className="space-y-12 animate-slide-up">
          <section className="grid lg:grid-cols-1 gap-8">
            <EditSummary
              editMode={editMode}
              requestedRegions={editableRegions}
              detectedRegions={products.map((p) => p.region_label).filter((v, i, arr) => arr.indexOf(v) === i)}
              appliedRegions={products.map((p) => p.region_label).filter((v, i, arr) => arr.indexOf(v) === i)}
            />
            
            {editSummary && (
              <div className="glass-card p-8 border-l-4 border-blue-500 bg-blue-500/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 13.1216 16 12.017 16H10.017C8.91243 16 8.01699 16.8954 8.01699 18V21H14.017ZM14.017 21H18.017V18C18.017 15.2386 15.7784 13 13.017 13H11.017C8.25558 13 6.01699 15.2386 6.01699 18V21H10.017M7 10C7 11.6569 8.34315 13 10 13C11.6569 13 13 11.6569 13 10C13 8.34315 11.6569 7 10 7C8.34315 7 7 8.34315 7 10ZM10 11C9.44772 11 9 10.5523 9 10C9 9.44772 9.44772 9 10 9C10.5523 9 11 9.44772 11 10C11 10.5523 10.5523 11 10 11Z"/></svg>
                </div>
                <h3 className="text-xl font-bold text-blue-400 mb-3 flex items-center gap-2">
                  ✨ AI Analysis & Refinement
                </h3>
                <p className="text-slate-200 text-lg leading-relaxed italic">
                  "{editSummary}"
                </p>
              </div>
            )}
          </section>

          {originalImageUrl && results[0]?.image_url && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold font-['Outfit']">Before & After Slider</h3>
              <div className="glass-card p-6 shadow-3d-lg hover-3d">
                <BeforeAfterSlider
                  beforeImage={originalImageUrl}
                  afterImage={results[0].image_url}
                />
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold font-['Outfit']">Design Variations</h3>
              <p className="text-sm text-slate-500 font-medium">Results stored in your history</p>
            </div>
            <ResultGallery results={results} originalImageUrl={originalImageUrl} />
          </div>

          <section className="pt-10 border-t border-white/5">
            <h3 className="text-2xl font-bold font-['Outfit'] mb-8">Furniture Matches</h3>
            <ProductRecommendations products={products} />
          </section>
        </div>
      )}
    </main>
  );
}
