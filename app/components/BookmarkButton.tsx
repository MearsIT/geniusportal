import { useFavourites } from "~/hooks/useFavourites";

interface BookmarkButtonProps {
  id: string;
}

export default function BookmarkButton({ id }: BookmarkButtonProps) {
  const { isFavourited, toggleFavourite } = useFavourites();
  const saved = isFavourited(id);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavourite(id);
      }}
      className={`p-xs rounded-full transition-all hover:scale-110 ${
        saved
          ? "text-primary"
          : "text-on-surface-variant hover:text-primary"
      }`}
      aria-label={saved ? "Remove from favourites" : "Add to favourites"}
    >
      <span className={`material-symbols-outlined ${saved ? "filled" : ""}`}>
        bookmark
      </span>
    </button>
  );
}
