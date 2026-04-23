import { render, screen } from "@testing-library/react";
import HistoryGrid from "@/components/HistoryGrid";

const items = [
  {
    job_id: "job-1",
    style_name: "modern_minimalist",
    job_status: "completed",
    created_at: "2026-03-20T12:00:00Z",
    preview_url: ""
  }
];

describe("HistoryGrid", () => {
  it("renders history items", () => {
    render(<HistoryGrid items={items} />);
    expect(screen.getByText(/modern minimalist/i)).toBeInTheDocument();
    expect(screen.getByText(/completed/i)).toBeInTheDocument();
  });
});
