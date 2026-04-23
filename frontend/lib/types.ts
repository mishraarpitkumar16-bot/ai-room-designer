export type UploadResponse = {
  upload_id: string;
  original_image_url: string;
  room_type?: string | null;
};

export type GeneratePayload = {
  upload_id: string;
  style_name: string;
  custom_prompt?: string;
  negative_prompt?: string;
  num_outputs?: number;
  guidance_scale?: number;
  num_inference_steps?: number;
  edit_mode?: string;
  editable_regions?: string[];
};

export type EditSummaryData = {
  edit_mode: string;
  requested_regions: string[];
  detected_regions: string[];
  applied_regions: string[];
};

export type GenerateResponse = {
  job_id: string;
  job_status: string;
  message: string;
};

export type CompareGenerateResponse = {
  compare_id: string;
  jobs: {
    style_name: string;
    job_id: string;
    job_status: string;
  }[];
};

export type CompareJobCard = {
  style_name: string;
  job_id: string;
  status: string;
  progress: number;
  image_url?: string | null;
  products?: ProductItem[];
};

export type JobStatusResponse = {
  job_id: string;
  job_status: string;
  progress: number;
  current_stage: string;
  edit_summary?: string | null;
  error_message?: string | null;
};


export type ResultItem = {
  result_id: string;
  image_url: string;
  preview_url?: string | null;
  rank_score?: number | null;
};

export type ResultResponse = {
  job_id: string;
  job_status: string;
  edit_summary?: string | null;
  results: ResultItem[];
};


export type ProductItem = {
  region_label: string;
  region_score?: number | null;
  similarity_score?: number | null;
  bbox?: number[] | null;
  product: {
    product_id: string;
    product_name: string;
    category?: string | null;
    brand?: string | null;
    product_image_url?: string | null;
    product_url?: string | null;
    price?: number | null;
    currency?: string | null;
  };
};

export type JobProductsResponse = {
  job_id: string;
  items: ProductItem[];
};

export type HistoryItem = {
  job_id: string;
  style_name: string;
  job_status: string;
  created_at: string;
  preview_url?: string | null;
};

export type HistoryResponse = {
  items: HistoryItem[];
};
