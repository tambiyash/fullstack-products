import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../src/App";
import { useCartStore } from "../../src/store/cartStore";
import { installFetchMockWithCart } from "../installFetchMockWithCart";

const mockProducts = [
  {
    id: 1,
    title: "Fjallraven Backpack",
    price: 109.95,
    description: "Your perfect pack.",
    category: "men's clothing",
    image: "https://example.com/img.png",
    rating: { rate: 3.9, count: 120 },
  },
];

describe("App", () => {
  beforeEach(() => {
    installFetchMockWithCart(mockProducts);
    useCartStore.setState({ isOpen: false, items: {}, hydrated: false });
  });

  it("renders navbar brand and cart toggle", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText("Equal")).toBeInTheDocument();
      expect(screen.getByText("Experts")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /toggle cart/i })).toBeInTheDocument();
  });

  it("shows loading then product grid after fetch", async () => {
    render(<App />);
    expect(screen.getByRole("status", { name: /loading products/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("product-card-1")).toBeInTheDocument();
    });
    expect(screen.getByRole("heading", { name: "Fjallraven Backpack" })).toBeInTheDocument();
  });

  it("adds items to cart multiple times and shows correct qty and totals", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("product-card-1")).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", { name: /add fjallraven backpack to cart/i })
    );
    await user.click(
      screen.getByRole("button", { name: /add fjallraven backpack to cart/i })
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/2 items in cart/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /toggle cart/i }));
    const dialog = screen.getByRole("dialog", { name: "Cart" });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("Your Cart")).toBeInTheDocument();

    const cartItems = within(dialog).getByRole("list", { name: /cart items/i });
    await waitFor(() => {
      expect(
        within(cartItems).getByLabelText(/cart quantity for fjallraven backpack:\s*2/i)
      ).toBeInTheDocument();
    });
    expect(within(dialog).getAllByText("$219.90")[0]).toBeInTheDocument();
    expect(within(dialog).getAllByText("$219.90")).toHaveLength(2);
  });
});
