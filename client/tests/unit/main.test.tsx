import { beforeEach, describe, expect, it, vi } from "vitest";

describe("main", () => {
  beforeEach(() => {
    document.body.innerHTML = `<div id="root"></div>`;
    vi.resetModules();
  });

  it("mounts the app into #root", async () => {
    const render = vi.fn();
    const createRoot = vi.fn(() => ({ render }));

    vi.doMock("react-dom/client", () => ({ createRoot }));
    vi.doMock("../../src/App", () => ({ default: () => null }));
    vi.doMock("../../src/index.css", () => ({}));

    await import("../../src/main");

    expect(createRoot).toHaveBeenCalledTimes(1);
    expect(createRoot).toHaveBeenCalledWith(document.getElementById("root"));
    expect(render).toHaveBeenCalledTimes(1);
  });
});

