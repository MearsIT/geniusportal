import { useCallback, useEffect, useState } from "react";
import Layout from "~/components/Layout";
import Card from "~/components/Card";
import { useFavourites } from "~/hooks/useFavourites";
import { algoliaClient, INDEX_NAME } from "~/lib/algoliaClient";
import type { ApprenticeshipHit } from "~/lib/types";

export default function Favourites() {
  const { favourites } = useFavourites();
  const [hits, setHits] = useState<ApprenticeshipHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (favourites.length === 0) {
      setHits([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const filterStr = favourites
      .map((id) => `objectID:"${id}"`)
      .join(" OR ");

    algoliaClient
      .searchSingleIndex<ApprenticeshipHit>(INDEX_NAME, {
        query: "",
        filters: filterStr,
        hitsPerPage: 100,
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
      })
      .then((results) => {
        if (!cancelled) {
          const ordered = favourites
            .map((id) => results.hits.find((h) => h.objectID === id))
            .filter(Boolean) as ApprenticeshipHit[];
          setHits(ordered);
        }
      })
      .catch(() => {
        if (!cancelled) setHits([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [favourites]);

  return (
    <Layout>
      <div className="max-w-container-max mx-auto px-gutter py-sm">
        <h1 className="font-display-lg text-display-lg text-on-surface mb-sm">
          Saved Apprenticeships
        </h1>

        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-sm">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-outline-variant p-sm animate-pulse"
              >
                <div className="h-4 bg-surface-container-high rounded w-3/4 mb-xs" />
                <div className="h-3 bg-surface-container-high rounded w-1/2 mb-sm" />
                <div className="h-3 bg-surface-container-high rounded w-full" />
              </div>
            ))}
          </div>
        )}

        {!loading && hits.length === 0 && (
          <div className="text-center py-xl">
            <span className="material-symbols-outlined text-on-surface-variant text-display-lg">
              bookmark_border
            </span>
            <p className="text-body-lg text-on-surface-variant mt-sm">
              No saved apprenticeships yet
            </p>
            <p className="text-body-md text-on-surface-variant mt-xs">
              Search and bookmark listings to save them here.
            </p>
          </div>
        )}

        {!loading && hits.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-sm">
            {hits.map((hit) => (
              <Card key={hit.objectID} hit={hit} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
