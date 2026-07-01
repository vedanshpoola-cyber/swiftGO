"use client";

import { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string;
  searchFields?: (keyof T | string)[];
  actions?: (row: T) => React.ReactNode;
  emptyMessage?: string;
  pageSize?: number;
}

export function DataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  keyExtractor,
  searchFields,
  actions,
  emptyMessage = "No records found.",
  pageSize = 20
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    if (!query.trim() || !searchFields?.length) return rows;
    const q = query.toLowerCase();
    return rows.filter(row =>
      searchFields.some(f => String((row as Record<string, unknown>)[f as string] ?? "").toLowerCase().includes(q))
    );
  }, [rows, query, searchFields]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = String((a as Record<string, unknown>)[sortKey] ?? "");
      const bv = String((b as Record<string, unknown>)[sortKey] ?? "");
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) { setSortDir(d => d === "asc" ? "desc" : "asc"); }
    else { setSortKey(key); setSortDir("asc"); }
    setPage(0);
  };

  const getValue = (row: T, key: string) => {
    const parts = key.split(".");
    let val: unknown = row;
    for (const p of parts) val = (val as Record<string, unknown>)?.[p];
    return val;
  };

  return (
    <div className="flex flex-col gap-4">
      {searchFields && searchFields.length > 0 && (
        <label className="glass flex h-11 max-w-xs items-center gap-2.5 rounded-[18px] px-4">
          <Search className="size-4 text-accent" />
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); setPage(0); }}
            placeholder="Filter records…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </label>
      )}
      <div className="overflow-x-auto rounded-[20px] border border-white/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03]">
              {columns.map(col => (
                <th
                  key={String(col.key)}
                  onClick={() => col.sortable !== false && toggleSort(String(col.key))}
                  className={cn(
                    "px-4 py-3 text-left text-xs font-black uppercase tracking-wider text-muted",
                    col.sortable !== false && "cursor-pointer select-none hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable !== false && sortKey === String(col.key) && (
                      sortDir === "asc" ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />
                    )}
                  </span>
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right text-xs font-black uppercase tracking-wider text-muted">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-8 text-center text-muted">{emptyMessage}</td></tr>
            ) : (
              paged.map((row, i) => (
                <tr key={keyExtractor(row)} className={cn("border-b border-white/[0.06] transition-colors hover:bg-white/[0.03]", i % 2 === 0 ? "" : "bg-white/[0.015]")}>
                  {columns.map(col => (
                    <td key={String(col.key)} className="px-4 py-3 text-sm">
                      {col.render ? col.render(row) : <span className="text-foreground/80">{String(getValue(row, String(col.key)) ?? "—")}</span>}
                    </td>
                  ))}
                  {actions && <td className="px-4 py-3 text-right">{actions(row)}</td>}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{sorted.length} records · page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="rounded-[12px] border border-white/10 px-3 py-1.5 font-bold disabled:opacity-40 hover:bg-white/[0.06]">Prev</button>
            <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="rounded-[12px] border border-white/10 px-3 py-1.5 font-bold disabled:opacity-40 hover:bg-white/[0.06]">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
