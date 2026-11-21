export default function InfoSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-2">
      <span className="sr-only">Memuat info terbaru...</span>
      <div className="h-4 w-full max-w-sm animate-pulse rounded bg-white/20 motion-reduce:animate-none" />
      <div className="h-4 w-2/3 max-w-xs animate-pulse rounded bg-white/15 motion-reduce:animate-none" />
    </div>
  );
}
