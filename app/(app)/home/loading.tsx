export default function HomeLoading() {
  return (
    <div className="px-4 pb-6 space-y-4 animate-pulse">
      {/* Greeting */}
      <div className="pt-1 space-y-1.5">
        <div className="skeleton h-3 w-20 rounded-full" />
        <div className="skeleton h-6 w-32 rounded-[8px]" />
      </div>
      {/* Wallet card */}
      <div className="skeleton h-16 w-full rounded-[18px]" />
      {/* Search */}
      <div className="skeleton h-11 w-full rounded-[18px]" />
      {/* Service grid */}
      <div>
        <div className="skeleton h-3 w-20 rounded-full mb-3" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-[76px] rounded-[18px]" />
          ))}
        </div>
      </div>
      {/* Promo */}
      <div className="skeleton h-[80px] w-full rounded-[20px]" />
      {/* Restaurants */}
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-[66px] w-full rounded-[16px]" />
        ))}
      </div>
    </div>
  );
}
