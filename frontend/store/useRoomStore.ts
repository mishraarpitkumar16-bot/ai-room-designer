import { create } from "zustand";
import { ResultItem, ProductItem } from "@/lib/types";

type RoomState = {
  uploadId: string | null;
  originalImageUrl: string | null;
  roomType: string;
  selectedStyle: string;
  customPrompt: string;
  negativePrompt: string;
  editMode: string;
  editableRegions: string[];
  jobId: string | null;
  editSummary: string | null;
  status: string;

  progress: number;
  results: ResultItem[];
  products: ProductItem[];
  compareMode: boolean;
  selectedCompareStyles: string[];
  compareWinnerJobId: string | null;
  numInferenceSteps: number;
  guidanceScale: number;
  compareJobs: {
    style_name: string;
    job_id: string;
    status: string;
    progress: number;
    image_url?: string | null;
    products?: ProductItem[];
  }[];
  setUploadData: (uploadId: string, originalImageUrl: string) => void;
  setRoomType: (roomType: string) => void;
  setSelectedStyle: (style: string) => void;
  setCustomPrompt: (prompt: string) => void;
  setNegativePrompt: (prompt: string) => void;
  setEditMode: (mode: string) => void;
  setEditableRegions: (regions: string[]) => void;
  setCompareMode: (value: boolean) => void;
  setSelectedCompareStyles: (styles: string[]) => void;
  setCompareWinnerJobId: (jobId: string | null) => void;
  setNumInferenceSteps: (steps: number) => void;
  setGuidanceScale: (scale: number) => void;
  setEditSummary: (summary: string | null) => void;
  setCompareJobs: (jobs: any[]) => void;

  updateCompareJob: (jobId: string, data: Partial<any>) => void;
  setJobData: (jobId: string, status: string) => void;
  setProgressData: (status: string, progress: number) => void;
  setResults: (results: ResultItem[]) => void;
  setProducts: (products: ProductItem[]) => void;
  resetAll: () => void;
};

const DEFAULT_LABELS = [
  "sofa",
  "chair",
  "table",
  "coffee_table",
  "bed",
  "lamp",
  "rug",
  "plant",
  "wall_art",
  "storage",
  "decor",
  "curtain"
];

export const useRoomStore = create<RoomState>((set) => ({
  uploadId: null,
  originalImageUrl: null,
  roomType: "living_room",
  selectedStyle: "modern_minimalist",
  customPrompt: "",
  negativePrompt: "distorted furniture, blur, duplicate objects",
  editMode: "full_redesign",
  editableRegions: DEFAULT_LABELS,
  editSummary: null,
  jobId: null,

  status: "idle",
  progress: 0,
  numInferenceSteps: 25,
  guidanceScale: 7.5,
  results: [],
  products: [],
  compareMode: false,
  selectedCompareStyles: ["modern_minimalist", "luxury", "scandinavian"],
  compareWinnerJobId: null,
  compareJobs: [],

  setUploadData: (uploadId, originalImageUrl) =>
    set({ uploadId, originalImageUrl }),

  setRoomType: (roomType) => set({ roomType }),
  setSelectedStyle: (selectedStyle) => set({ selectedStyle }),
  setCustomPrompt: (customPrompt) => set({ customPrompt }),
  setNegativePrompt: (negativePrompt) => set({ negativePrompt }),
  setEditMode: (editMode) => set({ editMode }),
  setEditableRegions: (editableRegions) => set({ editableRegions }),
  setJobData: (jobId, status) => set({ jobId, status }),
  setProgressData: (status, progress) => set({ status, progress }),
  setResults: (results) => set({ results }),
  setProducts: (products) => set({ products }),
  setNumInferenceSteps: (numInferenceSteps) => set({ numInferenceSteps }),
  setGuidanceScale: (guidanceScale) => set({ guidanceScale }),
  setEditSummary: (editSummary) => set({ editSummary }),
  setCompareMode: (compareMode) => set({ compareMode }),

  setSelectedCompareStyles: (selectedCompareStyles) => set({ selectedCompareStyles }),
  setCompareWinnerJobId: (compareWinnerJobId) => set({ compareWinnerJobId }),
  setCompareJobs: (compareJobs) => set({ compareJobs }),
  updateCompareJob: (jobId, data) =>
    set((state) => ({
      compareJobs: state.compareJobs.map((job) =>
        job.job_id === jobId ? { ...job, ...data } : job
      )
    })),

  resetAll: () =>
    set({
      uploadId: null,
      originalImageUrl: null,
      roomType: "living_room",
      selectedStyle: "modern_minimalist",
      customPrompt: "",
      negativePrompt: "distorted furniture, blur, duplicate objects",
      editMode: "full_redesign",
      editableRegions: DEFAULT_LABELS,
      jobId: null,
      editSummary: null,
      status: "idle",

      progress: 0,
      numInferenceSteps: 20,
      guidanceScale: 7.5,
      results: [],
      products: [],
      compareMode: false,
      selectedCompareStyles: ["modern_minimalist", "luxury", "scandinavian"],
      compareWinnerJobId: null,
      compareJobs: []
    })
}));
