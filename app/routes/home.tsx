import { useCallback, useState } from "react";
import Layout from "~/components/Layout";
import SearchBar from "~/components/SearchBar";
import FilterSidebar from "~/components/FilterSidebar";
import Card from "~/components/Card";
import Pagination from "~/components/Pagination";
import { useAlgoliaSearch } from "~/hooks/useAlgoliaSearch";
import { useSearchState } from "~/hooks/useSearchState";
import type { SortOption } from "~/lib/types";

export default function Home() {
  const [searchParams, updateSearch] = useSearchState();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const results = useAlgoliaSearch(searchParams);

  const handleQueryChange = useCallback(
    (query: string) => {
      updateSearch({ ...searchParams, query, page: 0 });
    },
    [searchParams, updateSearch]
  );

  const handleFilterChange = useCallback(
    (filters: typeof searchParams.filters) => {
      updateSearch({ ...searchParams, filters, page: 0 });
    },
    [searchParams, updateSearch]
  );

  const handleSortChange = useCallback(
    (sort: SortOption) => {
      updateSearch({ ...searchParams, sort, page: 0 });
    },
    [searchParams, updateSearch]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      updateSearch({ ...searchParams, page });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [searchParams, updateSearch]
  );

  const activeFilterCount = Object.values(searchParams.filters).reduce(
    (acc, f) => acc + f.length,
    0
  );

  return (
    <Layout>
      <div className="max-w-container-max mx-auto px-gutter py-sm">
        <div className="mb-sm">
          <SearchBar query={searchParams.query} onQueryChange={handleQueryChange} />
        </div>

        <div className="flex gap-sm">
          <FilterSidebar
            facets={results.facets}
            filters={searchParams.filters}
            onFilterChange={handleFilterChange}
            open={filterDrawerOpen}
            onClose={() => setFilterDrawerOpen(false)}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-sm gap-sm">
              <div className="flex items-center gap-sm">
                <button
                  onClick={() => setFilterDrawerOpen(true)}
                  className="lg:hidden flex items-center gap-xs text-label-sm text-primary bg-secondary-container px-sm py-xs rounded-full"
                >
                  <span className="material-symbols-outlined text-body-md">
                    filter_list
                  </span>
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="bg-primary text-on-primary text-label-sm w-5 h-5 rounded-full flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <p className="text-body-md text-on-surface-variant">
                  {results.loading
                    ? "Searching..."
                    : `${results.nbHits.toLocaleString()} result${results.nbHits !== 1 ? "s" : ""}`}
                </p>
              </div>

              <div className="flex items-center gap-xs">
                <label className="text-label-sm text-on-surface-variant" htmlFor="sort-select">
                  Sort:
                </label>
                <select
                  id="sort-select"
                  value={searchParams.sort}
                  onChange={(e) => handleSortChange(e.target.value as SortOption)}
                  className="text-label-sm text-on-surface bg-surface-container-high border border-outline-variant rounded-lg px-xs py-base focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="relevance">Relevance</option>
                  <option value="date">Date Posted</option>
                  <option value="closingDate">Closing Date</option>
                </select>
              </div>
            </div>

            {results.error && (
              <div className="text-center py-xl">
                <span className="material-symbols-outlined text-error text-display-lg">
                  error
                </span>
                <p className="text-body-lg text-on-surface-variant mt-sm">
                  {results.error}
                </p>
                <button
                  onClick={() => handleQueryChange(searchParams.query)}
                  className="mt-sm text-label-sm text-primary font-medium hover:underline"
                >
                  Try again
                </button>
              </div>
            )}

            {results.loading && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-sm">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-outline-variant p-sm animate-pulse"
                  >
                    <div className="h-4 bg-surface-container-high rounded w-3/4 mb-xs" />
                    <div className="h-3 bg-surface-container-high rounded w-1/2 mb-sm" />
                    <div className="h-3 bg-surface-container-high rounded w-full mb-base" />
                    <div className="h-3 bg-surface-container-high rounded w-full" />
                    <div className="flex gap-xs mt-sm">
                      <div className="h-6 bg-surface-container-high rounded-full w-20" />
                      <div className="h-6 bg-surface-container-high rounded-full w-16" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!results.loading && !results.error && results.hits.length === 0 && (
              <div className="text-center py-xl">
                <span className="material-symbols-outlined text-on-surface-variant text-display-lg">
                  search_off
                </span>
                <p className="text-body-lg text-on-surface-variant mt-sm">
                  No apprenticeships found
                </p>
                <p className="text-body-md text-on-surface-variant mt-xs">
                  Try adjusting your search or filters
                </p>
              </div>
            )}

            {!results.loading && !results.error && results.hits.length > 0 && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-sm">
                  {results.hits.map((hit) => (
                    <Card key={hit.objectID} hit={hit} />
                  ))}
                </div>
                <Pagination
                  currentPage={searchParams.page}
                  totalPages={results.nbPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
