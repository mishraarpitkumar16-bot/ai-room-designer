'use client';

import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="glass-navbar">
      <div className="container-page flex items-center justify-between py-4">
        {/* Branding Reverted to Room AI but keeping the icon */}
        <Link href="/" className="flex items-center gap-4 group">
          <div className="w-10 h-10 flex items-center justify-center">
             <svg viewBox="0 0 100 100" className="w-full h-full text-cyan-400 group-hover:rotate-90 transition-transform duration-500">
               <path fill="currentColor" d="M50 0L65 35L100 50L65 65L50 100L35 65L0 50L35 35Z" />
             </svg>
          </div>
          <span className="text-xl font-bold tracking-[0.15em] uppercase text-white">
            ROOM AI <span className="text-white/60">2026</span>
          </span>
        </Link>

        {/* Menu Items Reverted to original functionality but keeping premium style */}
        <div className="flex items-center gap-8 text-[11px] font-bold uppercase tracking-[0.15em]">
          <Link href="/" className="text-white border-b-2 border-cyan-500 pb-1">Home</Link>
          <Link href="/upload" className="text-white/60 hover:text-white transition-colors">Redesign</Link>
          <Link href="/history" className="text-white/60 hover:text-white transition-colors">History</Link>
          <Link href="#" className="text-[#f59e0b] hover:text-[#fbbf24] transition-colors border-b border-[#f59e0b]/30">RESULTS</Link>
          
          <div className="flex items-center gap-6 ml-4">
            <button className="text-white/80 hover:text-cyan-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>
            <button className="text-white/80 hover:text-cyan-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/20 flex items-center justify-center overflow-hidden">
              <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=Cognizance" alt="user" className="w-full h-full" />
            </div>
            {isAuthenticated ? (
              <button onClick={handleLogout} className="text-white/60 hover:text-white text-[10px]">LOGOUT</button>
            ) : (
              <Link href="/login" className="text-white/60 hover:text-white text-[10px]">LOGIN</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
