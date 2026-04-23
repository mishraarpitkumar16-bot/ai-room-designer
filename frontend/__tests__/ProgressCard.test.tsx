import { render, screen } from "@testing-library/react";
import ProgressCard from "@/components/ProgressCard";

describe("ProgressCard", () => {
  it("shows status and progress", () => {
    render(<ProgressCard status="generating" progress={75} />);
    expect(screen.getByText(/Generation Progress/i)).toBeInTheDocument();
    expect(screen.getByText(/75%/i)).toBeInTheDocument();
    expect(screen.getByText(/generating/i)).toBeInTheDocument();
  });
});
