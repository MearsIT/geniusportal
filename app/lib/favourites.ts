const STORAGE_KEY = "ucas-favourites";

export function getFavourites(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export function addFavourite(id: string): void {
  const favs = getFavourites();
  favs.add(id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...favs]));
}

export function removeFavourite(id: string): void {
  const favs = getFavourites();
  favs.delete(id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...favs]));
}

export function clearFavourites(): void {
  localStorage.removeItem(STORAGE_KEY);
}
