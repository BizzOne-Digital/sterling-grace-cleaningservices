export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center py-32" role="status" aria-label="Loading">
      <span className="h-12 w-12 animate-spin rounded-full border-4 border-sage border-t-forest" />
    </div>
  );
}
