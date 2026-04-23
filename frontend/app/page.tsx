import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Premium Cyan/Gold Hero Section */}
      <section className="relative overflow-hidden py-32 flex flex-col items-start justify-center min-h-screen">
        <div className="container-page animate-fade-in text-left">
          <div className="flex items-center gap-3 mb-8">
            <span className="bg-white text-slate-900 px-4 py-1.5 font-bold text-[12px] rounded-sm">ROOM AI</span>
            <span className="text-white/60 text-[14px] font-bold tracking-[0.3em] uppercase opacity-70">presents...</span>
          </div>
          
          <div className="mb-14 space-y-2">
             <h4 className="text-cyan-400 text-[20px] font-bold tracking-[0.5em] mb-8 glow-text-cyan uppercase">ESTABLISHED 2026</h4>
             
             <h1 className="text-7xl md:text-9xl font-black tracking-tighter mb-2 leading-[0.85] text-white uppercase">
               INTERIOR
             </h1>
             <h1 className="text-7xl md:text-9xl font-black tracking-tighter mb-12 leading-[0.85] text-white uppercase glow-text-cyan">
               REDESIGNER
             </h1>
          </div>

          <p className="max-w-xl text-lg text-slate-300/80 mb-16 leading-relaxed tracking-tight font-medium border-l-2 border-cyan-500/30 pl-8">
            A celebration of space, design, and AI innovation. 
            Join us as we explore, learn, and build the future of interior architecture 
            with pixel-perfect precision.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-10">
            <Link href="/upload" className="btn-premium-v2">
              DASHBOARD
            </Link>
            <Link href="/history" className="btn-outline-premium">
              VIEW HISTORY
            </Link>
          </div>
        </div>

        {/* Decorative elements matching image aesthetic */}
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-1/4 -left-20 w-64 h-64 bg-gold-500/10 rounded-full blur-[100px] -z-10" />
      </section>

      {/* Features Grid */}
      <section className="container-page py-20 animate-slide-up">
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard 
            title="Instant High-Fidelity" 
            desc="Generate 4K quality interior renders in under 2 minutes with local inference."
            icon={<SparklesIcon />}
          />
          <FeatureCard 
            title="Structural Integrity" 
            desc="Our Depth-Anything V2 engine preserves exact room dimensions and layouts."
            icon={<BlueprintIcon />}
          />
          <FeatureCard 
            title="Style Personalization" 
            desc="Choose from Luxury, Minimalist, Scandinavian, or custom AI-prompted styles."
            icon={<PaletteIcon />}
          />
        </div>
      </section>
      
      {/* Showcase / CTA Section */}
      <section className="container-page pb-32">
        <div className="glass-card p-12 md:p-20 text-center relative overflow-hidden group shadow-3d-lg hover-3d">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-indigo-600/5 group-hover:from-blue-600/10 transition-colors" />
          <h2 className="text-3xl md:text-4xl font-bold mb-6 relative">Ready to see your room in a new light?</h2>
          <p className="text-slate-400 mb-10 max-w-xl mx-auto relative">Join thousands of interior enthusiasts using AI to envision their dream spaces.</p>
          <Link href="/signup" className="btn-premium relative shadow-3d-md hover:translate-y-[-2px] active:translate-y-[1px]">Get Started Free</Link>
        </div>
      </section>
    </main>
  );
}

function FeatureCard({ title, desc, icon }: { title: string, desc: string, icon: React.ReactNode }) {
  return (
    <div className="glass-card card-3d p-8 hover:bg-white/5 transition-all border-white/5 group shadow-3d-md hover:shadow-3d-lg">
      <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:translate-z-10 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

// Icons
const SparklesIcon = () => (
  <svg className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const BlueprintIcon = () => (
  <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
  </svg>
);

const PaletteIcon = () => (
  <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a1 1 0 010 2H5v12a2 2 0 002 2h12a2 2 0 002-2v-1M7 7h10" />
  </svg>
);
