'use client';

import React, { Suspense } from 'react';
import RocketParticles from './RocketParticles';

/**
 * BackgroundVideo Component
 * Restored to Deep Space Starry Sky to match Cognizance image
 */
const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none -z-50 bg-[#020617]">
      {/* High-Quality Deep Space / Starry Sky Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 object-cover w-full h-full opacity-35 brightness-[0.7] contrast-125"
      >
        <source 
          src="https://assets.mixkit.co/videos/preview/mixkit-background-of-a-starry-sky-and-the-milky-way-40156-large.mp4" 
          type="video/mp4" 
        />
      </video>

      {/* Depth Layering for Deep Space Feel */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/40 via-transparent to-[#020617]/80" />
      
      {/* 3D Particle Rocket Overlay (Cyan/Gold) */}
      <div className="absolute inset-0 z-10 opacity-70">
        <Suspense fallback={null}>
          <RocketParticles />
        </Suspense>
      </div>

      {/* Cinematic Vignette for readability */}
      <div className="absolute inset-0 z-20 pointer-events-none shadow-[inset_0_0_200px_rgba(2,6,23,0.9)]" />
      
      {/* Glowing AI Assistant Icon - Matches Image Style */}
      <div className="absolute bottom-10 right-10 z-50 animate-pulse pointer-events-none">
        <div className="relative group">
          <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-2xl transition-all duration-700" />
          <div className="w-16 h-16 bg-[#00f5ff]/10 backdrop-blur-md flex items-center justify-center border border-[#00f5ff]/30 rounded-full shadow-[0_0_30px_rgba(0,245,255,0.3)]">
            <svg viewBox="0 0 100 100" className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_12px_rgba(0,245,255,0.8)]">
              <path fill="currentColor" d="M20 40h60v40H20z M30 30h40v10H30z M40 20h20v10H40z M25 50h10v10h-10z M65 50h10v10h-10z M45 65h10v5h-10z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackgroundVideo;
