import { useSearchParams } from "react-router";
import type { SearchParams, SortOption } from "~/lib/types";

const EMPTY_FILTERS = {
  region: [],
  level: [],
  industry: [],
  nation: [],
  sector: [],
  vacancyType: [],
};

function parseArray(value: string | null): string[] {
  if (!value) return [];
  return value.split(",").filter(Boolean);
}

export function useSearchState(): [
  SearchParams,
  (update: Partial<SearchParams>) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams();

  const state: SearchParams = {
    query: searchParams.get("q") ?? "",
    filters: {
      region: parseArray(searchParams.get("region")),
      level: parseArray(searchParams.get("level")),
      industry: parseArray(searchParams.get("industry")),
      nation: parseArray(searchParams.get("nation")),
      sector: parseArray(searchParams.get("sector")),
      vacancyType: parseArray(searchParams.get("vacancyType")),
    },
    page: Math.max(0, Number(searchParams.get("page") ?? 0) - 1),
    sort: (searchParams.get("sort") as SortOption) ?? "relevance",
  };

  function update(partial: Partial<SearchParams>) {
    const next = { ...state, ...partial };
    if (partial.filters) {
      next.filters = { ...EMPTY_FILTERS, ...partial.filters };
    }
    const params = new URLSearchParams();

    if (next.query) params.set("q", next.query);
    if (next.filters.region.length)
      params.set("region", next.filters.region.join(","));
    if (next.filters.level.length)
      params.set("level", next.filters.level.join(","));
    if (next.filters.industry.length)
      params.set("industry", next.filters.industry.join(","));
    if (next.filters.nation.length)
      params.set("nation", next.filters.nation.join(","));
    if (next.filters.sector.length)
      params.set("sector", next.filters.sector.join(","));
    if (next.filters.vacancyType.length)
      params.set("vacancyType", next.filters.vacancyType.join(","));

    if (next.page > 0) params.set("page", String(next.page + 1));
    if (next.sort !== "relevance") params.set("sort", next.sort);

    setSearchParams(params, { replace: true });
  }

  return [state, update];
}
