import { render, screen, fireEvent } from "@testing-library/react";
import { ProductGrid } from "../../src/components/ProductGrid";
import type { Product } from "../../src/types/product";

const products: Product[] = [
  {
    id: 1,
    title: "First Product",
    price: 10,
    description: "First desc",
    category: "cat1",
    image: "https://example.com/1.png",
    rating: { rate: 4, count: 10 },
  },
  {
    id: 2,
    title: "Second Product",
    price: 20,
    description: "Second desc",
    category: "cat2",
    image: "https://example.com/2.png",
    rating: { rate: 5, count: 20 },
  },
];

describe("ProductGrid", () => {
  it("renders a product card for each product", () => {
    render(<ProductGrid products={products} />);
    expect(screen.getByTestId("product-card-1")).toBeInTheDocument();
    expect(screen.getByTestId("product-card-2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "First Product" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Second Product" })).toBeInTheDocument();
  });

  it("has list role and aria-label for accessibility", () => {
    render(<ProductGrid products={products} />);
    const list = screen.getByRole("list", { name: "Product list" });
    expect(list).toBeInTheDocument();
  });

  it("calls onAddToCart with the correct product when Add is clicked", () => {
    const onAddToCart = vi.fn();
    render(<ProductGrid products={products} onAddToCart={onAddToCart} />);
    fireEvent.click(screen.getByRole("button", { name: /add first product to cart/i }));
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(products[0]);
  });

  it("renders empty list when products array is empty", () => {
    render(<ProductGrid products={[]} />);
    const list = screen.getByRole("list", { name: "Product list" });
    expect(list).toBeInTheDocument();
    expect(list.children).toHaveLength(0);
  });
});
