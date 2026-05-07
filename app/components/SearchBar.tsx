import { useState, useEffect } from "react";

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
}

export default function SearchBar({ query, onQueryChange }: SearchBarProps) {
  const [value, setValue] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => onQueryChange(value), 300);
    return () => clearTimeout(timer);
  }, [value, onQueryChange]);

  useEffect(() => {
    setValue(query);
  }, [query]);

  return (
    <div className="relative w-full">
      <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">
        search
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search apprenticeships..."
        className="w-full pl-12 pr-sm py-sm bg-surface-container-high rounded-full border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
      />
      {value && (
        <button
          onClick={() => setValue("")}
          className="absolute right-sm top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
          aria-label="Clear search"
        >
          <span className="material-symbols-outlined text-body-md">close</span>
        </button>
      )}
    </div>
  );
}
