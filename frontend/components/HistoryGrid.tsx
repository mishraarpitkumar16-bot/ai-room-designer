import Link from "next/link";
import { HistoryItem } from "@/lib/types";
import { BASE_MEDIA_URL } from "@/lib/api";

type Props = {
  items: HistoryItem[];
};

export default function HistoryGrid({ items }: Props) {
  if (!items.length) {
    return (
      <div className="glass-card p-12 text-center text-slate-500 shadow-3d-md">
        No history available yet. Start your first redesign project!
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
      {items.map((item) => (
        <div key={item.job_id} className="glass-card card-3d overflow-hidden group shadow-3d-md hover:shadow-3d-lg">
          <div className="relative h-64 overflow-hidden">
            {item.preview_url ? (
              <img
                src={`${BASE_MEDIA_URL}/${item.preview_url.replace(/\\/g, "/")}`}
                alt="History preview"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-slate-800 animate-pulse flex items-center justify-center">
                <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Processing</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div className="font-bold text-lg capitalize tracking-tight">
                {item.style_name.replaceAll("_", " ")}
              </div>
              <div className={`text-[10px] uppercase tracking-tighter px-2 py-1 rounded-full font-bold ${
                item.job_status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
              }`}>
                {item.job_status}
              </div>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              {new Date(item.created_at).toLocaleDateString(undefined, { 
                month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
              })}
            </div>

            <Link href={`/result/${item.job_id}`} className="btn-premium w-full text-center block py-2 text-sm shadow-3d-sm">
              View Design
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
