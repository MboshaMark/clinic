"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Clock, ArrowRight, RotateCcw, Info } from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { formatKes } from "@/lib/constants";

type ServiceItem = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  feeKes: number;
  iconName: string;
};

export function ServicesCatalogClient({
  services,
}: {
  services: ServiceItem[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ["All", ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchesCat = category === "All" || s.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [services, query, category]);

  return (
    <div className="space-y-6">
      {/* Search and Category Filter Controls */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="service-search" className="sr-only">
            Search outpatient medical services
          </label>
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services (e.g., paediatric, lab, check-up)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter services by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                category === cat
                  ? "bg-sky-600 text-white shadow-xs"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-sky-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-slate-600" role="status" aria-live="polite">
        Showing <strong>{filtered.length}</strong> of {services.length} outpatient services
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-14 px-6 text-center">
          <Info className="h-8 w-8 text-slate-400 mx-auto mb-3" />
          <h2 className="font-heading font-bold text-lg text-slate-900">
            No matching services found
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Try clearing your search term or selecting &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-600 text-white px-4 py-2 text-sm font-semibold hover:bg-sky-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((svc) => (
            <article
              key={svc.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 hover:border-sky-300 hover:shadow-md transition-all flex flex-col"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="h-12 w-12 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                  <ServiceIcon name={svc.iconName} className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-teal-50 text-teal-800 border border-teal-200 px-3 py-1 text-xs font-semibold">
                  {svc.category}
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold text-slate-900 mt-4">
                {svc.name}
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                {svc.description}
              </p>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <p className="font-heading font-bold text-slate-900">
                    {formatKes(svc.feeKes)}
                  </p>
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Approx. {svc.durationMinutes} mins
                  </p>
                </div>
                <Link
                  href={`/book?service=${svc.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Book</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 text-sm text-sky-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p>
          <strong>Academic Prototype Note:</strong> Listed KES fees are fictional
          demonstration figures representing a typical small private outpatient clinic in Kenya.
          No online payments are collected on this site.
        </p>
        <Link
          href="/contact"
          className="font-semibold text-sky-800 underline underline-offset-2 whitespace-nowrap"
        >
          Ask Reception →
        </Link>
      </div>
    </div>
  );
}
