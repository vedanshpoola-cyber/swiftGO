"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X, Car, ShoppingBag, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SearchResult = {
  restaurants: Array<{ id: string; name: string; category: string; rating: number }>;
  foodItems: Array<{ id: string; name: string; price: number }>;
  services: Array<{ id: string; label: string }>;
};

export function HomeSearchBar() {
  const [query, setQuery]       = useState("");
  const [results, setResults]   = useState<SearchResult | null>(null);
  const [loading, setLoading]   = useState(false);
  const [open, setOpen]         = useState(false);
  const debounce                = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router                  = useRouter();

  useEffect(() => {
    if (query.length < 2) { setResults(null); setOpen(false); return; }
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res  = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const json = await res.json();
        setResults(json.data);
        setOpen(true);
      } catch { /* silent */ } finally { setLoading(false); }
    }, 300);
  }, [query]);

  function clear() { setQuery(""); setResults(null); setOpen(false); }

  const hasResults = results && (
    results.restaurants.length + results.foodItems.length + results.services.length > 0
  );

  return (
    <div className="relative">
      <label className="flex h-11 items-center gap-2.5 rounded-[18px] border border-white/10 bg-white/[0.05] px-4">
        {loading
          ? <div className="size-4 shrink-0 animate-spin rounded-full border-2 border-[#afa5ff] border-t-transparent" />
          : <Search className="size-4 shrink-0 text-[#afa5ff]" />}
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setOpen(true)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#6b6980]"
          placeholder="Search rides, meals, stores…"
        />
        {query && (
          <button onClick={clear} className="shrink-0 text-[#6b6980]">
            <X className="size-4" />
          </button>
        )}
      </label>

      {open && hasResults && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-[20px] border border-white/10 bg-[#1c1c26] shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden">
          {results!.services.length > 0 && (
            <Section title="Services">
              {results!.services.map(s => (
                <Link key={s.id} href={s.label === "Ride" ? "/ride" : s.label === "Food" ? "/food" : "/wallet"}
                  onClick={clear}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.05] transition-colors">
                  <Car className="size-4 text-[#afa5ff] shrink-0" />
                  <span className="text-[13px] font-bold">{s.label}</span>
                </Link>
              ))}
            </Section>
          )}
          {results!.restaurants.length > 0 && (
            <Section title="Restaurants">
              {results!.restaurants.map(r => (
                <Link key={r.id} href={`/food/${r.id}`} onClick={clear}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.05] transition-colors">
                  <ShoppingBag className="size-4 text-[#afa5ff] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-[13px] font-bold">{r.name}</p>
                    <p className="text-[10px] text-[#aaa8b7]">{r.category}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                    <Star className="size-3 fill-amber-400" />
                    <span className="text-[10px] font-bold">{Number(r.rating).toFixed(1)}</span>
                  </div>
                </Link>
              ))}
            </Section>
          )}
          {results!.foodItems.length > 0 && (
            <Section title="Menu Items">
              {results!.foodItems.map(f => (
                <div key={f.id} onClick={clear}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.05] transition-colors cursor-pointer">
                  <ShoppingBag className="size-4 text-[#6b6980] shrink-0" />
                  <span className="flex-1 truncate text-[13px]">{f.name}</span>
                  <span className="text-[12px] font-bold text-[#afa5ff] shrink-0">${Number(f.price).toFixed(2)}</span>
                </div>
              ))}
            </Section>
          )}
        </div>
      )}

      {open && !hasResults && !loading && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-[20px] border border-white/10 bg-[#1c1c26] px-4 py-4 text-center">
          <p className="text-[12px] text-[#aaa8b7]">No results for &quot;{query}&quot;</p>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-white/[0.06] last:border-0">
      <p className="px-4 pt-3 pb-1 text-[10px] font-black uppercase tracking-wider text-[#6b6980]">{title}</p>
      {children}
    </div>
  );
}
