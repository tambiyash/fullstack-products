import { render, screen, fireEvent } from "@testing-library/react";
import { ProductCard } from "../../src/components/ProductCard";
import type { Product } from "../../src/types/product";
import { useCartStore } from "../../src/store/cartStore";

const product: Product = {
  id: 1,
  title: "Test Product",
  price: 29.99,
  description: "A short description for the product.",
  category: "electronics",
  image: "https://example.com/image.png",
  rating: { rate: 4.5, count: 100 },
};

describe("ProductCard", () => {
  beforeEach(() => {
    useCartStore.setState({ isOpen: false, items: {} });
  });

  it("renders product image, category, title, description and price", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByRole("img", { name: product.title })).toBeInTheDocument();
    expect(screen.getByTestId("product-category")).toHaveTextContent("electronics");
    expect(screen.getByTestId("product-title")).toHaveTextContent(product.title);
    expect(screen.getByTestId("product-description")).toHaveTextContent(product.description);
    expect(screen.getByTestId("product-price")).toHaveTextContent("$29.99");
  });

  it("truncates long descriptions", () => {
    const longDesc = "A".repeat(150);
    render(
      <ProductCard
        product={{
          ...product,
          description: longDesc,
        }}
      />
    );
    expect(screen.getByTestId("product-description").textContent).toMatch(/\.\.\.$/);
  });

  it("calls onAddToCart when Add button is clicked", () => {
    const onAddToCart = vi.fn();
    render(<ProductCard product={product} onAddToCart={onAddToCart} />);
    fireEvent.click(screen.getByRole("button", { name: /add test product to cart/i }));
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(product);
  });

  it("has accessible Add button with product name in label", () => {
    render(<ProductCard product={product} />);
    expect(
      screen.getByRole("button", { name: /add test product to cart/i })
    ).toBeInTheDocument();
  });

  it("shows slide-in minus button and updates per-item count when adding/removing", () => {
    render(<ProductCard product={product} />);

    fireEvent.click(screen.getByRole("button", { name: /add test product to cart/i }));
    expect(screen.getByLabelText(/1 of this item in cart/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /add test product to cart/i }));
    expect(screen.getByLabelText(/2 of this item in cart/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /decrease test product quantity/i })
    );
    expect(screen.getByLabelText(/1 of this item in cart/i)).toBeInTheDocument();

    // Back to 0 removes the per-item count (Add button remains)
    fireEvent.click(
      screen.getByRole("button", { name: /decrease test product quantity/i })
    );
    expect(screen.queryByLabelText(/of this item in cart/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /add test product to cart/i })
    ).toBeInTheDocument();
  });
});
