type Props = {
  styles: string[];
  roomType: string;
  editMode: string;
  requestedRegions: string[];
};

function pretty(items: string[]) {
  if (!items.length) return "None";
  return items.map((item) => item.replaceAll("_", " ")).join(", ");
}

export default function CompareSummary({
  styles,
  roomType,
  editMode,
  requestedRegions
}: Props) {
  return (
    <div className="card p-6 space-y-4">
      <div>
        <h3 className="text-2xl font-semibold">Comparison Summary</h3>
        <p className="text-sm text-slate-400 mt-1">
          Compare multiple interior styles generated from the same uploaded room.
        </p>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-sm text-slate-400 mb-1">Room Type</div>
          <div className="font-medium capitalize">
            {roomType.replaceAll("_", " ")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="text-sm text-slate-400 mb-1">Edit Mode</div>
          <div className="font-medium capitalize">
            {editMode.replaceAll("_", " ")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 md:col-span-2">
          <div className="text-sm text-slate-400 mb-1">Compared Styles</div>
          <div className="font-medium">{pretty(styles)}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 md:col-span-2 xl:col-span-4">
          <div className="text-sm text-slate-400 mb-1">Requested Regions</div>
          <div className="font-medium">{pretty(requestedRegions)}</div>
        </div>
      </div>
    </div>
  );
}
