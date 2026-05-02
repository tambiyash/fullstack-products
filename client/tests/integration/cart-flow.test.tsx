import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../src/App";
import { useCartStore } from "../../src/store/cartStore";
import { useProductsStore } from "../../src/store/productsStore";

const products = [
  {
    id: 1,
    title: "Swiss Made Vegetable Cutting Knife",
    price: 10,
    description: "Knife description",
    category: "kitchen",
    image: "https://example.com/knife.png",
    rating: { rate: 4.5, count: 10 },
  },
  {
    id: 2,
    title: "Non-Stick Frying Pan Professional",
    price: 20,
    description: "Pan description",
    category: "kitchen",
    image: "https://example.com/pan.png",
    rating: { rate: 4.2, count: 11 },
  },
];

describe("integration: cart flow", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return {
          ok: true,
          json: async () => products,
        } as unknown as Response;
      }) as unknown as typeof fetch
    );

    useCartStore.setState({ isOpen: false, items: {} });
    useProductsStore.setState({ products: [], loading: false, error: null });
  });

  it("loads products, adds/increments items, calculates totals, and removes items", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Products load
    await waitFor(() => {
      expect(screen.getByTestId("product-card-1")).toBeInTheDocument();
      expect(screen.getByTestId("product-card-2")).toBeInTheDocument();
    });

    // Add item #1 three times (Add button remains clickable)
    const addKnife = () =>
      screen.getByRole("button", { name: /add swiss made vegetable cutting knife to cart/i });
    await user.click(addKnife());
    await user.click(addKnife());
    await user.click(addKnife());

    // Navbar badge updates
    expect(screen.getByLabelText(/3 items in cart/i)).toBeInTheDocument();

    // Open cart popover
    await user.click(screen.getByRole("button", { name: /toggle cart/i }));
    const dialog = screen.getByRole("dialog", { name: "Cart" });
    expect(dialog).toBeInTheDocument();

    const cartList = within(dialog).getByRole("list", { name: /cart items/i });

    // Qty in cart
    expect(
      within(cartList).getByLabelText(/cart quantity for swiss made vegetable cutting knife:\s*3/i)
    ).toBeInTheDocument();

    // Line total and total: $30.00 (10 * 3)
    expect(within(dialog).getAllByText("$30.00")).toHaveLength(2);

    // Add item #2 once
    await user.click(
      screen.getByRole("button", { name: /add non-stick frying pan professional to cart/i })
    );
    expect(screen.getByLabelText(/4 items in cart/i)).toBeInTheDocument();

    // Totals update: (10*3) + (20*1) = $50.00
    expect(within(dialog).getByLabelText(/cart quantity for non-stick frying pan professional:\s*1/i)).toBeInTheDocument();
    expect(within(dialog).getAllByText("$50.00")).toHaveLength(1);

    // Remove item #1 by decrementing 3 times
    const decKnife = within(dialog).getByRole("button", {
      name: /decrease swiss made vegetable cutting knife quantity/i,
    });
    await user.click(decKnife);
    await user.click(decKnife);
    await user.click(decKnife);

    // Knife is gone; only pan remains, total $20.00
    expect(within(dialog).queryByText(/swiss made vegetable cutting knife/i)).not.toBeInTheDocument();
    expect(within(dialog).getAllByText("$20.00")).toHaveLength(2);
  });
});

