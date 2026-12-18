"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBasket,
} from "lucide-react";
import { BatchCard } from "@/components/BatchCard";
import { Button } from "@/components/ui/button";
import { batchService } from "@/services";
import type { Batch, CropCategory } from "@/types";

const CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const SORT_OPTIONS = [
  { value: "", label: "Latest Harvests" },
  { value: "harvest-asc", label: "Harvest Date: Soonest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function BatchesCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const urlCategory = searchParams.get("category") ?? "";
  const urlDistrict = searchParams.get("district") ?? "";
  const urlSort = searchParams.get("sort") ?? "";
  const parsedPage = Number(searchParams.get("page") ?? "1");
  const urlPage = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [districts, setDistricts] = useState<string[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    let active = true;
    batchService.getDistricts().then((list) => {
      if (active) setDistricts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, val] of Object.entries(updates)) {
        if (val === null || val === "" || val === "all") {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      }
      if (resetPage) {
        next.delete("page");
      }
      const queryStr = next.toString();
      router.push(queryStr ? `/batches?${queryStr}` : "/batches");
    },
    [router, searchParams]
  );

  // Debounce search input -> URL params
  useEffect(() => {
    if (searchInput === urlSearch) return;
    const timer = setTimeout(() => {
      updateParams({ search: searchInput.trim() }, true);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateParams]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    batchService
      .getBatches({
        search: urlSearch,
        category: urlCategory,
        district: urlDistrict,
        sort: urlSort,
        page: urlPage,
        limit: 9,
      })
      .then((res) => {
        if (!active) return;
        setBatches(res.batches);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [urlSearch, urlCategory, urlDistrict, urlSort, urlPage]);

  function handleClearFilters() {
    setSearchInput("");
    router.push("/batches");
  }

  const hasActiveFilters = Boolean(
    urlSearch || urlCategory || urlDistrict || urlSort
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Harvest Batches
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Reserve upcoming seasonal harvests directly from verified farmer
          cooperatives across Bangladesh.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mt-7 rounded-card border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr_auto] lg:items-end">
          <div>
            <label
              htmlFor="batch-search"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Search harvest
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="batch-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by batch title or crop name."
                className="h-10 w-full rounded-button border border-input bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="batch-category"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Crop Category
            </label>
            <select
              id="batch-category"
              value={urlCategory}
              onChange={(e) =>
                updateParams({ category: e.target.value }, true)
              }
              className="h-10 w-full rounded-button border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="batch-district"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              District
            </label>
            <select
              id="batch-district"
              value={urlDistrict}
              onChange={(e) =>
                updateParams({ district: e.target.value }, true)
              }
              className="h-10 w-full rounded-button border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Districts</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="batch-sort"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Sort by
            </label>
            <select
              id="batch-sort"
              value={urlSort}
              onChange={(e) => updateParams({ sort: e.target.value }, true)}
              className="h-10 w-full rounded-button border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters && urlPage === 1}
            className="h-10 px-2 text-xs font-semibold text-primary underline underline-offset-4 transition-colors hover:text-primary/80 disabled:cursor-default disabled:opacity-45 lg:text-right"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-5 text-xs font-medium text-muted-foreground">
        {isLoading
          ? "Loading harvest batches..."
          : `Showing ${batches.length} of ${total} batches`}
      </p>

      {/* Grid / Loading / Empty State */}
      {isLoading ? (
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[390px] animate-pulse rounded-card border border-border bg-card"
            />
          ))}
        </div>
      ) : batches.length === 0 ? (
        <div className="mx-auto mt-8 max-w-lg rounded-card border border-border bg-card px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex size-24 items-center justify-center rounded-card bg-background text-primary">
            <ShoppingBasket className="size-10" />
          </div>
          <h2 className="mt-5 font-heading text-2xl font-bold text-foreground">
            No harvests match your search
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {urlSearch || urlCategory || urlDistrict
              ? `We couldn't find any open harvest batches${
                  urlSearch ? ` for "${urlSearch}"` : ""
                }${urlCategory ? ` in ${urlCategory}` : ""}${
                  urlDistrict ? ` (${urlDistrict})` : ""
                }. Clear your filters to browse all seasonal crops.`
              : "There are currently no open harvest batches available."}
          </p>
          <Button
            onClick={handleClearFilters}
            className="mt-6 px-6 font-semibold"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <BatchCard key={batch._id} batch={batch} index={index} />
            ))}
          </div>

          {/* Pagination */}
          <nav
            aria-label="Pagination"
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
          >
            <Button
              variant="outline"
              size="sm"
              disabled={urlPage <= 1}
              onClick={() => updateParams({ page: urlPage - 1 }, false)}
              className="h-9 gap-1 border-border bg-card px-3 text-foreground hover:bg-muted"
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => {
                const isCurrent = pageNum === urlPage;
                return (
                  <Button
                    key={pageNum}
                    variant={isCurrent ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateParams({ page: pageNum }, false)}
                    className={`size-9 px-0 ${
                      isCurrent
                        ? ""
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {pageNum}
                  </Button>
                );
              }
            )}

            <Button
              variant="outline"
              size="sm"
              disabled={urlPage >= totalPages}
              onClick={() => updateParams({ page: urlPage + 1 }, false)}
              className="h-9 gap-1 border-border bg-card px-3 text-foreground hover:bg-muted"
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </nav>
        </>
      )}
    </div>
  );
}
