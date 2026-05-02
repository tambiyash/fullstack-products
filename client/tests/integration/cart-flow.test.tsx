import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../src/App";
import { useCartStore } from "../../src/store/cartStore";
import { useProductsStore } from "../../src/store/productsStore";
import { installFetchMockWithCart } from "../installFetchMockWithCart";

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
    installFetchMockWithCart(products);
    useCartStore.setState({ isOpen: false, items: {}, hydrated: false });
    useProductsStore.setState({ products: [], loading: false, error: null });
  });

  it("loads products, adds/increments items, calculates totals, and removes items", async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("product-card-1")).toBeInTheDocument();
      expect(screen.getByTestId("product-card-2")).toBeInTheDocument();
    });

    const addKnife = () =>
      screen.getByRole("button", { name: /add swiss made vegetable cutting knife to cart/i });
    await user.click(addKnife());
    await user.click(addKnife());
    await user.click(addKnife());

    await waitFor(() => {
      expect(screen.getByLabelText(/3 items in cart/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /toggle cart/i }));
    const dialog = screen.getByRole("dialog", { name: "Cart" });
    expect(dialog).toBeInTheDocument();

    const cartList = within(dialog).getByRole("list", { name: /cart items/i });

    await waitFor(() => {
      expect(
        within(cartList).getByLabelText(/cart quantity for swiss made vegetable cutting knife:\s*3/i)
      ).toBeInTheDocument();
    });

    expect(within(dialog).getAllByText("$30.00")).toHaveLength(2);

    await user.click(
      screen.getByRole("button", { name: /add non-stick frying pan professional to cart/i })
    );
    await waitFor(() => {
      expect(screen.getByLabelText(/4 items in cart/i)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(
        within(dialog).getByLabelText(/cart quantity for non-stick frying pan professional:\s*1/i)
      ).toBeInTheDocument();
    });
    expect(within(dialog).getAllByText("$50.00")).toHaveLength(1);

    const decKnife = within(dialog).getByRole("button", {
      name: /decrease swiss made vegetable cutting knife quantity/i,
    });
    await user.click(decKnife);
    await user.click(decKnife);
    await user.click(decKnife);

    await waitFor(() => {
      expect(within(dialog).queryByText(/swiss made vegetable cutting knife/i)).not.toBeInTheDocument();
    });
    expect(within(dialog).getAllByText("$20.00")).toHaveLength(2);
  });
});
