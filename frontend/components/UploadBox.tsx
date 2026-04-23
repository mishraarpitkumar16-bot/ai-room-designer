'use client';

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon } from "lucide-react";

type Props = {
  onFileSelect: (file: File) => void;
};

export default function UploadBox({ onFileSelect }: Props) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "image/jpeg": [],
      "image/png": [],
      "image/webp": []
    }
  });

  return (
    <div
      {...getRootProps()}
      className={`glass-card p-12 border-2 border-dashed transition-all duration-300 cursor-pointer text-center group ${
        isDragActive 
          ? "border-blue-500 bg-blue-500/10 scale-[1.02]" 
          : "border-white/10 hover:border-white/20 hover:bg-white/5"
      }`}
    >
      <input {...getInputProps()} />
      <div className="w-20 h-20 bg-blue-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
        {isDragActive ? (
          <Upload className="w-10 h-10 text-blue-400 animate-bounce" />
        ) : (
          <ImageIcon className="w-10 h-10 text-blue-500" />
        )}
      </div>
      <h3 className="text-xl font-bold mb-2">
        {isDragActive ? "Drop the room photo" : "Upload Room Photo"}
      </h3>
      <p className="text-slate-400 max-w-xs mx-auto text-sm leading-relaxed">
        Drag and drop your room image here, or click to browse files.
        <br />
        <span className="text-slate-500 mt-2 block italic">Supports JPG, PNG, WEBP</span>
      </p>
    </div>
  );
}
