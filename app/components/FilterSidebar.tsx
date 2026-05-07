import type { AlgoliaFacets, SearchParams } from "~/lib/types";

interface FilterSidebarProps {
  facets: AlgoliaFacets;
  filters: SearchParams["filters"];
  onFilterChange: (filters: SearchParams["filters"]) => void;
  open: boolean;
  onClose: () => void;
}

interface FacetSectionProps {
  label: string;
  values: Record<string, number>;
  selected: string[];
  onToggle: (value: string) => void;
}

function FacetSection({
  label,
  values,
  selected,
  onToggle,
}: FacetSectionProps) {
  const sorted = Object.entries(values)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  if (sorted.length === 0) return null;

  return (
    <div className="mb-md">
      <h3 className="font-label-sm text-label-sm text-on-surface mb-xs font-medium uppercase tracking-wider">
        {label}
      </h3>
      <div className="flex flex-col gap-base">
        {sorted.map(([value, count]) => (
          <label
            key={value}
            className="flex items-center gap-xs cursor-pointer group"
          >
            <input
              type="checkbox"
              checked={selected.includes(value)}
              onChange={() => onToggle(value)}
              className="w-4 h-4 rounded accent-primary"
            />
            <span className="text-body-md text-on-surface group-hover:text-primary transition-colors flex-1 truncate">
              {value}
            </span>
            <span className="text-label-sm text-on-surface-variant tabular-nums">
              {count}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function FilterSidebar({
  facets,
  filters,
  onFilterChange,
  open,
  onClose,
}: FilterSidebarProps) {
  function toggleFilter(key: keyof SearchParams["filters"], value: string) {
    const current = filters[key];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [key]: next });
  }

  function resetAll() {
    onFilterChange({
      region: [],
      level: [],
      industry: [],
      nation: [],
      sector: [],
      vacancyType: [],
    });
  }

  const hasActiveFilters = Object.values(filters).some((f) => f.length > 0);

  const sidebar = (
    <div className="custom-scrollbar overflow-y-auto">
      <div className="flex items-center justify-between mb-sm">
        <h2 className="font-headline-md text-headline-md text-on-surface">
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            onClick={resetAll}
            className="text-label-sm text-primary hover:text-on-primary-container transition-colors"
          >
            Reset All
          </button>
        )}
      </div>

      <FacetSection
        label="Region"
        values={facets["Addresses.Region"]}
        selected={filters.region}
        onToggle={(v) => toggleFilter("region", v)}
      />
      <FacetSection
        label="Level"
        values={facets["Level.ApprenticeshipType"]}
        selected={filters.level}
        onToggle={(v) => toggleFilter("level", v)}
      />
      <FacetSection
        label="Industry"
        values={facets.Industry}
        selected={filters.industry}
        onToggle={(v) => toggleFilter("industry", v)}
      />
      <FacetSection
        label="Nation"
        values={facets["Level.Nation"]}
        selected={filters.nation}
        onToggle={(v) => toggleFilter("nation", v)}
      />
      <FacetSection
        label="Sector"
        values={facets.Sector}
        selected={filters.sector}
        onToggle={(v) => toggleFilter("sector", v)}
      />
      <FacetSection
        label="Vacancy Type"
        values={facets.VacancyType}
        selected={filters.vacancyType}
        onToggle={(v) => toggleFilter("vacancyType", v)}
      />
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 bg-surface-container-low rounded-xl border border-outline-variant p-sm">
        {sidebar}
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={onClose}
          />
          <aside className="relative w-80 max-w-[85vw] bg-surface-container-low shadow-lg p-sm overflow-y-auto">
            <div className="flex items-center justify-between mb-sm">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Filters
              </h2>
              <button
                onClick={onClose}
                className="text-on-surface-variant hover:text-on-surface"
                aria-label="Close filters"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      )}
    </>
  );
}
