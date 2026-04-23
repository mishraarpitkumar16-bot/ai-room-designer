import { render, screen } from "@testing-library/react";
import ProductRecommendations from "@/components/ProductRecommendations";

const products = [
  {
    region_label: "sofa",
    region_score: 0.92,
    similarity_score: 0.88,
    bbox: [10, 10, 100, 100],
    product: {
      product_id: "1",
      product_name: "Modern Beige Sofa",
      category: "sofa",
      brand: "UrbanLiving",
      product_image_url: "",
      product_url: "",
      price: 32999,
      currency: "INR"
    }
  }
];

describe("ProductRecommendations", () => {
  it("renders grouped product cards", () => {
    render(<ProductRecommendations products={products} />);
    expect(screen.getByText(/Sofa Suggestions/i)).toBeInTheDocument();
    expect(screen.getByText(/Modern Beige Sofa/i)).toBeInTheDocument();
  });
});
