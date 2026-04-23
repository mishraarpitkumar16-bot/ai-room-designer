"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UploadBox from "@/components/UploadBox";
import StyleSelector from "@/components/StyleSelector";
import RegionSelector from "@/components/RegionSelector";
import CompareStyleSelector from "@/components/CompareStyleSelector";
import { uploadRoomImage, generateDesign, generateCompareDesign } from "@/lib/api";
import { useRoomStore } from "@/store/useRoomStore";

export default function UploadPage() {
  const router = useRouter();

  const {
    roomType,
    selectedStyle,
    customPrompt,
    negativePrompt,
    editMode,
    editableRegions,
    compareMode,
    selectedCompareStyles,
    numInferenceSteps,
    guidanceScale,
    setUploadData,
    setRoomType,
    setSelectedStyle,
    setCustomPrompt,
    setNegativePrompt,
    setEditMode,
    setEditableRegions,
    setJobData,
    setCompareMode,
    setSelectedCompareStyles,
    setCompareJobs,
    setNumInferenceSteps,
    setGuidanceScale,
  } = useRoomStore();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleGenerate = async () => {
    try {
      if (!file) {
        alert("Please upload a room image first.");
        return;
      }

      setLoading(true);

      const userId = "00000000-0000-0000-0000-000000000001";

      const uploadRes = await uploadRoomImage(file, roomType, userId);
      setUploadData(uploadRes.upload_id, uploadRes.original_image_url);

      if (compareMode) {
        if (selectedCompareStyles.length < 2) {
          alert("Please select at least 2 styles for compare mode.");
          return;
        }

        const compareRes = await generateCompareDesign({
          upload_id: uploadRes.upload_id,
          styles: selectedCompareStyles,
          custom_prompt: customPrompt,
          negative_prompt: negativePrompt,
          num_outputs: 1,
          guidance_scale: guidanceScale,
          num_inference_steps: numInferenceSteps,
          edit_mode: editMode,
          editable_regions: editableRegions
        });

        setCompareJobs(
          compareRes.jobs.map((job: any) => ({
            ...job,
            status: job.job_status,
            progress: 0
          }))
        );

        router.push(`/compare/${compareRes.compare_id}`);
        return;
      }

      const generateRes = await generateDesign({
        upload_id: uploadRes.upload_id,
        style_name: selectedStyle,
        custom_prompt: customPrompt,
        negative_prompt: negativePrompt,
        num_outputs: 2,
        guidance_scale: guidanceScale,
        num_inference_steps: numInferenceSteps,
        edit_mode: editMode,
        editable_regions: editableRegions
      });

      setJobData(generateRes.job_id, generateRes.job_status);
      router.push(`/result/${generateRes.job_id}`);
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Something went wrong while generating design.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container-page space-y-12 animate-fade-in">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-4xl font-bold font-['Outfit'] mb-4">Upload Your Space</h2>
        <p className="text-slate-400 text-lg">
          Transform your room using our high-fidelity AI engine. 
          Upload a clear photo and choose your desired style below.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          <UploadBox onFileSelect={handleFileSelect} />

          {preview && (
            <div className="glass-card p-4 group overflow-hidden">
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-h-[500px] object-cover rounded-2xl group-hover:scale-[1.01] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent pointer-events-none" />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="glass-card hover-3d shadow-3d-lg p-8 space-y-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span className="w-1.5 h-6 bg-blue-500 rounded-full" />
              Design Configuration
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block mb-3 text-sm font-semibold text-slate-300">Room Type</label>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="input-premium py-3"
                >
                  <option value="living_room">🛋️ Living Room</option>
                  <option value="bedroom">🛏️ Bedroom</option>
                  <option value="kitchen">🍳 Kitchen</option>
                  <option value="office">💼 Office</option>
                </select>
              </div>

              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={compareMode}
                    onChange={(e) => setCompareMode(e.target.checked)}
                    className="w-5 h-5 accent-blue-500 rounded-md cursor-pointer"
                  />
                  <label className="font-semibold cursor-pointer">Multi-style Compare</label>
                </div>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Generate up to 4 styles simultaneously for rapid creative comparison.
                </p>
              </div>

              {compareMode ? (
                <CompareStyleSelector
                  selectedStyles={selectedCompareStyles}
                  onChange={setSelectedCompareStyles}
                />
              ) : (
                <div>
                  <label className="block mb-4 text-sm font-semibold text-slate-300">Aesthetic Style</label>
                  <StyleSelector value={selectedStyle} onChange={setSelectedStyle} />
                </div>
              )}

              <RegionSelector
                editMode={editMode}
                editableRegions={editableRegions}
                onEditModeChange={setEditMode}
                onRegionsChange={setEditableRegions}
              />

              <div className="space-y-4">
                <div>
                  <label className="block mb-3 text-sm font-semibold text-slate-300">Custom Directives (AI Prompt)</label>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    className="input-premium min-h-[120px] text-sm leading-relaxed"
                    placeholder="E.g., cinematic lighting, luxury textures, oak wood flooring, floor-to-ceiling windows..."
                  />
                </div>

                <div className="glass-card p-6 border-blue-500/20 bg-blue-500/5">
                  <h4 className="text-sm font-bold text-blue-400 mb-5 flex items-center gap-2 uppercase tracking-wider">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    Performance Engine
                  </h4>
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Steps</label>
                        <span className="text-lg font-['Outfit'] font-bold text-blue-400">{numInferenceSteps}</span>
                      </div>
                      <input
                        type="range" min="10" max="50" step="1"
                        value={numInferenceSteps}
                        onChange={(e) => setNumInferenceSteps(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Guidance</label>
                        <span className="text-lg font-['Outfit'] font-bold text-indigo-400">{guidanceScale}</span>
                      </div>
                      <input
                        type="range" min="1" max="20" step="0.5"
                        value={guidanceScale}
                        onChange={(e) => setGuidanceScale(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="btn-premium w-full flex items-center justify-center gap-3 py-5 text-lg shadow-3d-md hover:translate-y-[-2px] active:translate-y-[1px]"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    Generate Redesign
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
