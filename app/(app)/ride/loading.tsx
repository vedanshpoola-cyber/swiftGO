export default function RideLoading() {
  return (
    <div className="animate-pulse">
      {/* Sub-nav skeleton */}
      <div className="flex gap-2 px-4 pt-2 pb-3">
        {[80, 90, 72].map((w, i) => (
          <div key={i} style={{ width: w }} className="skeleton h-8 rounded-full shrink-0" />
        ))}
      </div>
      {/* Map */}
      <div className="skeleton h-[200px] w-full" />
      {/* Sheet */}
      <div className="px-4 pt-4 space-y-3">
        <div className="skeleton h-11 w-full rounded-[18px]" />
        <div className="skeleton h-11 w-full rounded-[18px]" />
        <div className="space-y-2 pt-1">
          <div className="skeleton h-3 w-24 rounded-full" />
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-[88px] flex-1 rounded-[18px]" />)}
          </div>
        </div>
        <div className="skeleton h-[46px] w-full rounded-[16px]" />
        <div className="skeleton h-12 w-full rounded-[20px]" />
      </div>
    </div>
  );
}
