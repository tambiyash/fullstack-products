import { render, screen } from "@testing-library/react";
import { LoadingState } from "../../src/components/LoadingState";

describe("LoadingState", () => {
  it("renders loading message and has status role", () => {
    render(<LoadingState />);
    expect(screen.getByRole("status", { name: /loading products/i })).toBeInTheDocument();
    expect(screen.getByText(/loading products/i)).toBeInTheDocument();
  });
});
