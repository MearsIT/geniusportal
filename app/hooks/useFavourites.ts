import { useCallback, useSyncExternalStore } from "react";
import {
  getFavourites,
  addFavourite,
  removeFavourite,
} from "~/lib/favourites";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function useFavourites() {
  const favourites = useSyncExternalStore(subscribe, () =>
    [...getFavourites()].sort()
  );

  const isFavourited = useCallback(
    (id: string) => favourites.includes(id),
    [favourites]
  );

  const toggleFavourite = useCallback((id: string) => {
    if (getFavourites().has(id)) {
      removeFavourite(id);
    } else {
      addFavourite(id);
    }
    window.dispatchEvent(new Event("storage"));
  }, []);

  return { favourites, isFavourited, toggleFavourite };
}
