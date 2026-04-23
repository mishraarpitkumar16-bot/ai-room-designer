import { render, screen, fireEvent } from "@testing-library/react";
import StyleSelector from "@/components/StyleSelector";

describe("StyleSelector", () => {
  it("calls onChange when style selected", () => {
    const onChange = jest.fn();

    render(
      <StyleSelector value="modern_minimalist" onChange={onChange} />
    );

    fireEvent.click(screen.getByText(/Luxury/i));
    expect(onChange).toHaveBeenCalledWith("luxury");
  });
});
