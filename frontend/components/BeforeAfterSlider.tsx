"use client";

import { useMemo, useState } from "react";
import { BASE_MEDIA_URL } from '@/lib/api';

type Props = {
  beforeImage: string;
  afterImage: string;
};

export default function BeforeAfterSlider({ beforeImage, afterImage }: Props) {
  const [position, setPosition] = useState(50);

  const beforeSrc = useMemo(() => {
    if (beforeImage.startsWith("http")) return beforeImage;
    return `${BASE_MEDIA_URL}/${beforeImage.replace(/\\/g, "/")}`;
  }, [beforeImage]);

  const afterSrc = useMemo(() => {
    if (afterImage.startsWith("http")) return afterImage;
    return `${BASE_MEDIA_URL}/${afterImage.replace(/\\/g, "/")}`;
  }, [afterImage]);

  return (
    <div className="card p-4">
      <h3 className="text-xl font-semibold mb-4">Before / After Comparison</h3>

      <div className="relative w-full overflow-hidden rounded-2xl">
        <img
          src={beforeSrc}
          alt="Original room"
          className="w-full h-[500px] object-cover"
        />

        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${position}%` }}
        >
          <img
            src={afterSrc}
            alt="Redesigned room"
            className="w-full h-[500px] object-cover"
          />
        </div>

        <div
          className="absolute inset-y-0"
          style={{ left: `${position}%`, transform: "translateX(-50%)" }}
        >
          <div className="w-1 h-full bg-white/90" />
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="w-full mt-4"
      />
    </div>
  );
}
