import { ProductItem } from "@/lib/types";

type Props = {
  products: ProductItem[];
};

function groupByRegion(items: ProductItem[]) {
  return items.reduce((acc, item) => {
    const key = item.region_label || "other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, ProductItem[]>);
}

export default function ProductRecommendations({ products }: Props) {
  if (!products.length) {
    return (
      <div className="card p-6 text-slate-400">
        No product recommendations available yet.
      </div>
    );
  }

  const grouped = groupByRegion(products);

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([region, items]) => (
        <div key={region} className="card p-6">
          <h3 className="text-xl font-semibold capitalize mb-4">
            {region.replaceAll("_", " ")} Suggestions
          </h3>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {items.map((item, idx) => (
              <div
                key={`${item.product.product_id}-${idx}`}
                className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden"
              >
                {item.product.product_image_url ? (
                  <img
                    src={item.product.product_image_url}
                    alt={item.product.product_name}
                    className="w-full h-56 object-cover"
                  />
                ) : (
                  <div className="w-full h-56 bg-slate-800" />
                )}

                <div className="p-4 space-y-2">
                  <div className="font-semibold">
                    {item.product.product_name}
                  </div>

                  <div className="text-sm text-slate-400">
                    {item.product.brand || "Unknown brand"} •{" "}
                    {item.product.category || "uncategorized"}
                  </div>

                  <div className="text-sm text-slate-300">
                    Match Score:{" "}
                    {item.similarity_score
                      ? item.similarity_score.toFixed(3)
                      : "N/A"}
                  </div>

                  <div className="text-sm text-slate-300">
                    Region Confidence:{" "}
                    {item.region_score ? item.region_score.toFixed(3) : "N/A"}
                  </div>

                  <div className="text-lg font-bold pt-1">
                    {item.product.price != null
                      ? `${item.product.currency || "INR"} ${item.product.price}`
                      : "Price unavailable"}
                  </div>

                  {item.product.product_url && (
                    <a
                      href={item.product.product_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block mt-2 btn-secondary"
                    >
                      View Product
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
