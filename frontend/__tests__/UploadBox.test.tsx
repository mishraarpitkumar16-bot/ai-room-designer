import { render, screen } from "@testing-library/react";
import UploadBox from "@/components/UploadBox";

describe("UploadBox", () => {
  it("renders upload text", () => {
    // Basic wrapper needed if using useRoomStore in components, but standard testing
    render(<UploadBox onFileSelect={jest.fn()} />);
    expect(screen.getByText(/Drag & drop room image here/i)).toBeInTheDocument();
  });
});
