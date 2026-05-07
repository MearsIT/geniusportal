export interface ApprenticeshipHit {
  objectID: string;
  Title?: string;
  EmployerName?: string;
  Employer?: { Name?: string };
  Salary?: string;
  Industry?: string;
  Sector?: string;
  ApprenticeshipLevel?: string;
  Level?: {
    ApprenticeshipType?: string;
    Nation?: string;
  };
  VacancyReference?: string;
  DatePosted?: string;
  ClosingDate?: string;
  StartDate?: string;
  UcasVacancyUrl?: string;
  VacancyUrl?: string;
  GeneralDescription?: string;
  Addresses?: Array<{
    Region?: string;
    Locality?: string;
    Postcode?: string;
  }>;
  VacancyType?: string;
  Promoted?: boolean;
  Owner?: { Name?: string };
}

export interface AlgoliaFacets {
  "Addresses.Region": Record<string, number>;
  Industry: Record<string, number>;
  "Level.ApprenticeshipType": Record<string, number>;
  "Level.Nation": Record<string, number>;
  Sector: Record<string, number>;
  VacancyType: Record<string, number>;
}

export type SortOption = "relevance" | "date" | "closingDate";

export interface SearchParams {
  query: string;
  filters: {
    region: string[];
    level: string[];
    industry: string[];
    nation: string[];
    sector: string[];
    vacancyType: string[];
  };
  page: number;
  sort: SortOption;
}

export interface SearchState {
  hits: ApprenticeshipHit[];
  facets: AlgoliaFacets;
  nbHits: number;
  nbPages: number;
  loading: boolean;
  error: string | null;
}
