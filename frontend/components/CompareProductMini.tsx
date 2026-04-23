import { ProductItem } from "@/lib/types";

type Props = {
  products: ProductItem[];
};

export default function CompareProductMini({ products }: Props) {
  if (!products.length) {
    return (
      <div className="text-sm text-slate-400">
        No product suggestions yet.
      </div>
    );
  }

  const limited = products.slice(0, 3);

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium text-slate-300">
        Suggested Products
      </div>

      <div className="space-y-3">
        {limited.map((item, idx) => (
          <div
            key={`${item.product.product_id}-${idx}`}
            className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"
          >
            {item.product.product_image_url ? (
              <img
                src={item.product.product_image_url}
                alt={item.product.product_name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-slate-800" />
            )}

            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">
                {item.product.product_name}
              </div>
              <div className="text-xs text-slate-400">
                {item.region_label.replaceAll("_", " ")} •{" "}
                {item.product.category || "uncategorized"}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {item.product.price != null
                  ? `${item.product.currency || "INR"} ${item.product.price}`
                  : "Price unavailable"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
