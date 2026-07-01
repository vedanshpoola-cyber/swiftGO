"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Search, X, Car, ShoppingBag, Package, Store, HeartPulse, Wallet, Zap, BriefcaseBusiness, MapPin, Utensils, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const SERVICE_ICONS: Record<string, React.ElementType> = {
  Ride: Car, Food: ShoppingBag, Delivery: Package, Mart: Store,
  Health: HeartPulse, Wallet: Wallet, "EV Rental": Zap, Business: BriefcaseBusiness
};

interface SearchResults {
  restaurants: { id: string; name: string; category: string; rating: number; delivery_time: string }[];
  foodItems: { id: string; name: string; category: string; price: number }[];
  services: { id: string; label: string; icon: string }[];
  recommendations: { id: string; title: string; subtitle: string; kind: string }[];
}

interface GlobalSearchProps {
  placeholder?: string;
  className?: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function GlobalSearch({ placeholder = "Search rides, meals, stores", className }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 320);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) { setResults(null); setLoading(false); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data);
    } catch {
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { search(debouncedQuery); }, [debouncedQuery, search]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const hasResults = results && (
    results.restaurants.length + results.foodItems.length +
    results.services.length + results.recommendations.length > 0
  );

  const clear = () => { setQuery(""); setResults(null); setOpen(false); inputRef.current?.blur(); };

  return (
    <div ref={containerRef} className={cn("relative mx-5 mt-3", className)}>
      {/* Input bar */}
      <label className="glass flex h-14 items-center gap-3 rounded-[24px] px-4 cursor-text">
        <Search className={cn("size-5 shrink-0 transition-colors", loading ? "text-accent/60 animate-pulse" : "text-accent")} />
        <input
          ref={inputRef}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          placeholder={placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        <AnimatePresence>
          {query && (
            <motion.button
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              onClick={clear}
              className="shrink-0 grid size-6 place-items-center rounded-full bg-white/10 text-muted"
            >
              <X className="size-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      </label>

      {/* Results overlay */}
      <AnimatePresence>
        {open && query.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[480px] overflow-y-auto rounded-[24px] border border-white/10 bg-[#19191f]/98 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.56)] backdrop-blur-2xl"
          >
            {loading && !results && (
              <div className="flex items-center gap-3 px-3 py-4 text-sm text-muted">
                <div className="size-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
                Searching…
              </div>
            )}

            {!loading && !hasResults && query.length >= 2 && (
              <p className="px-3 py-4 text-sm text-muted">No results for <strong className="text-foreground">"{query}"</strong></p>
            )}

            {/* Services */}
            {results && results.services.length > 0 && (
              <ResultGroup label="Services">
                <div className="grid grid-cols-2 gap-2">
                  {results.services.map((svc) => {
                    const Icon = SERVICE_ICONS[svc.label] ?? Car;
                    return (
                      <ResultChip key={svc.id}>
                        <span className="grid size-7 shrink-0 place-items-center rounded-[10px] bg-accent text-[#111116]">
                          <Icon className="size-3.5" />
                        </span>
                        <span className="text-xs font-semibold">{svc.label}</span>
                      </ResultChip>
                    );
                  })}
                </div>
              </ResultGroup>
            )}

            {/* Restaurants */}
            {results && results.restaurants.length > 0 && (
              <ResultGroup label="Restaurants">
                {results.restaurants.map((r) => (
                  <ResultRow key={r.id}
                    icon={<span className="grid size-9 place-items-center rounded-[14px] bg-accent/15"><MapPin className="size-4 text-accent" /></span>}
                    title={r.name}
                    subtitle={`${r.category} · ${r.delivery_time}`}
                    right={<span className="flex items-center gap-1 text-xs font-bold text-accent"><Star className="size-3" />{r.rating}</span>}
                  />
                ))}
              </ResultGroup>
            )}

            {/* Food Items */}
            {results && results.foodItems.length > 0 && (
              <ResultGroup label="Menu Items">
                {results.foodItems.map((f) => (
                  <ResultRow key={f.id}
                    icon={<span className="grid size-9 place-items-center rounded-[14px] bg-accent/15"><Utensils className="size-4 text-accent" /></span>}
                    title={f.name}
                    subtitle={f.category}
                    right={<span className="text-xs font-bold text-accent">${Number(f.price).toFixed(2)}</span>}
                  />
                ))}
              </ResultGroup>
            )}

            {/* Recommendations */}
            {results && results.recommendations.length > 0 && (
              <ResultGroup label="Recommendations">
                {results.recommendations.map((rec) => (
                  <ResultRow key={rec.id}
                    icon={<span className="grid size-9 place-items-center rounded-[14px] bg-white/[0.08]"><Star className="size-4 text-accent" /></span>}
                    title={rec.title}
                    subtitle={rec.subtitle}
                  />
                ))}
              </ResultGroup>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2 last:mb-0">
      <p className="mb-2 px-1 text-[10px] font-black uppercase tracking-widest text-muted">{label}</p>
      <div className="grid gap-1">{children}</div>
    </div>
  );
}

function ResultRow({ icon, title, subtitle, right }: { icon: React.ReactNode; title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <button className="flex w-full items-center gap-3 rounded-[16px] px-2 py-2 text-left transition-colors hover:bg-white/[0.055]">
      {icon}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </button>
  );
}

function ResultChip({ children }: { children: React.ReactNode }) {
  return (
    <button className="flex items-center gap-2 rounded-[16px] border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.08]">
      {children}
    </button>
  );
}
