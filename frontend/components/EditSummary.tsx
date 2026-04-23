type Props = {
  editMode: string;
  requestedRegions: string[];
  detectedRegions: string[];
  appliedRegions: string[];
};

function pretty(items: string[]) {
  if (!items.length) return "None";
  return items.map((item) => item.replaceAll("_", " ")).join(", ");
}

export default function EditSummary({
  editMode,
  requestedRegions,
  detectedRegions,
  appliedRegions
}: Props) {
  return (
    <div className="card p-6 space-y-4">
      <div>
        <h3 className="text-xl font-semibold">Edit Summary</h3>
        <p className="text-sm text-slate-400 mt-1">
          Shows what the system was asked to edit and what was actually detected.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-sm text-slate-400 mb-1">Mode</div>
          <div className="font-medium capitalize">
            {editMode.replaceAll("_", " ")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-sm text-slate-400 mb-1">Requested Regions</div>
          <div className="font-medium">{pretty(requestedRegions)}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-sm text-slate-400 mb-1">Detected Regions</div>
          <div className="font-medium">{pretty(detectedRegions)}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-sm text-slate-400 mb-1">Applied Regions</div>
          <div className="font-medium">{pretty(appliedRegions)}</div>
        </div>
      </div>
    </div>
  );
}
