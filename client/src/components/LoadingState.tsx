export function LoadingState() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-16"
      role="status"
      aria-live="polite"
      aria-label="Loading products"
    >
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
        aria-hidden
      />
      <p className="text-muted">Loading products…</p>
    </div>
  );
}
