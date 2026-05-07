import { useCallback, useEffect, useRef, useState } from "react";
import { algoliaClient, INDEX_NAME } from "~/lib/algoliaClient";
import type {
  ApprenticeshipHit,
  AlgoliaFacets,
  SearchParams,
} from "~/lib/types";

interface UseAlgoliaSearchResult {
  hits: ApprenticeshipHit[];
  facets: AlgoliaFacets;
  nbHits: number;
  nbPages: number;
  loading: boolean;
  error: string | null;
}

function buildFilterString(filters: SearchParams["filters"]): string {
  const parts: string[] = [];
  if (filters.region.length)
    parts.push(
      filters.region.map((v) => `Addresses.Region:"${v}"`).join(" OR ")
    );
  if (filters.level.length)
    parts.push(
      filters
        .level.map((v) => `Level.ApprenticeshipType:"${v}"`)
        .join(" OR ")
    );
  if (filters.industry.length)
    parts.push(filters.industry.map((v) => `Industry:"${v}"`).join(" OR "));
  if (filters.nation.length)
    parts.push(filters.nation.map((v) => `Level.Nation:"${v}"`).join(" OR "));
  if (filters.sector.length)
    parts.push(filters.sector.map((v) => `Sector:"${v}"`).join(" OR "));
  if (filters.vacancyType.length)
    parts.push(
      filters.vacancyType.map((v) => `VacancyType:"${v}"`).join(" OR ")
    );
  return parts.map((p) => `(${p})`).join(" AND ");
}

function getSortIndexName(sort: string): string {
  switch (sort) {
    case "date":
      return INDEX_NAME + "_date_posted_desc";
    case "closingDate":
      return INDEX_NAME + "_closing_date_asc";
    default:
      return INDEX_NAME;
  }
}

export function useAlgoliaSearch(
  params: SearchParams
): UseAlgoliaSearchResult {
  const [state, setState] = useState<UseAlgoliaSearchResult>({
    hits: [],
    facets: {
      "Addresses.Region": {},
      Industry: {},
      "Level.ApprenticeshipType": {},
      "Level.Nation": {},
      Sector: {},
      VacancyType: {},
    },
    nbHits: 0,
    nbPages: 0,
    loading: false,
    error: null,
  });

  const abortRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const performSearch = useCallback(
    async (p: SearchParams, signal: AbortSignal) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const filterString = buildFilterString(p.filters);
        const results = await algoliaClient.searchSingleIndex<
          ApprenticeshipHit
        >(getSortIndexName(p.sort), {
          query: p.query,
          page: p.page,
          hitsPerPage: 20,
          filters: filterString || undefined,
          facets: [
            "Addresses.Region",
            "Industry",
            "Level.ApprenticeshipType",
            "Level.Nation",
            "Sector",
            "VacancyType",
          ],
          attributesToRetrieve: [
            "Title",
            "EmployerName",
            "Employer.Name",
            "Salary",
            "Industry",
            "Sector",
            "ApprenticeshipLevel",
            "Level.ApprenticeshipType",
            "Level.Nation",
            "VacancyReference",
            "DatePosted",
            "ClosingDate",
            "StartDate",
            "UcasVacancyUrl",
            "VacancyUrl",
            "GeneralDescription",
            "Addresses.Region",
            "Addresses.Locality",
            "Addresses.Postcode",
            "VacancyType",
            "Promoted",
            "Owner.Name",
          ],
        });

        if (!signal.aborted) {
          setState({
            hits: results.hits,
            facets: (results.facets ?? {}) as AlgoliaFacets,
            nbHits: results.nbHits,
            nbPages: results.nbPages,
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        if (!signal.aborted) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: err instanceof Error ? err.message : "Search failed",
          }));
        }
      }
    },
    []
  );

  useEffect(() => {
    abortRef.current = true;

    const id = setTimeout(() => {
      abortRef.current = false;
      performSearch(params, abortRef.current);
    }, params.query ? 300 : 0);

    return () => {
      clearTimeout(id);
      abortRef.current = true;
    };
  }, [params, performSearch]);

  return state;
}
