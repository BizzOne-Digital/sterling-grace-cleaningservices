export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="animate-pulse">
      <div className="h-[320px] bg-forest/80" />
      <div className="container-x grid gap-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-72 rounded-[20px] bg-sage" />
        ))}
      </div>
    </div>
  );
}
