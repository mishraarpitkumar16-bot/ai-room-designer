type Props = {
  status: string;
  progress: number;
};

export default function ProgressCard({ status, progress }: Props) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Generation Progress</h3>
        <span className="text-sm text-slate-400">{progress}%</span>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
        <div
          className="bg-blue-600 h-3 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="mt-4 text-slate-300">
        Current status: <span className="font-semibold">{status}</span>
      </p>
    </div>
  );
}
