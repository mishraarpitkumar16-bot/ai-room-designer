import { render, screen, fireEvent } from "@testing-library/react";
import RegionSelector from "@/components/RegionSelector";

describe("RegionSelector", () => {
  it("calls preset change", () => {
    const onEditModeChange = jest.fn();
    const onRegionsChange = jest.fn();

    render(
      <RegionSelector
        editMode="full_redesign"
        editableRegions={["sofa"]}
        onEditModeChange={onEditModeChange}
        onRegionsChange={onRegionsChange}
      />
    );

    fireEvent.click(screen.getByText(/decor only/i));
    expect(onEditModeChange).toHaveBeenCalledWith("decor_only");
  });
});
