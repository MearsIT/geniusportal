import BookmarkButton from "./BookmarkButton";
import type { ApprenticeshipHit } from "~/lib/types";

interface CardProps {
  hit: ApprenticeshipHit;
}

function stripHtml(html?: string): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").trim();
}

function getDaysUntil(dateStr?: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ClosingBadge({ days }: { days: number | null }) {
  if (days === null) return null;

  const isClosed = days < 0;
  const isUrgent = days >= 0 && days < 7;
  const isWarning = days >= 7 && days < 30;

  return (
    <span
      className={`inline-flex items-center gap-xs text-label-sm px-xs py-base rounded-full ${
        isClosed
          ? "bg-error-container text-on-error-container"
          : isUrgent
            ? "bg-error-container text-on-error-container"
            : isWarning
              ? "bg-tertiary-container text-on-tertiary-container"
              : "bg-surface-container-high text-on-surface-variant"
      }`}
    >
      <span className="material-symbols-outlined text-body-md">event</span>
      {isClosed ? "Closed" : days === 0 ? "Closes today" : `${days}d left`}
    </span>
  );
}

export default function Card({ hit }: CardProps) {
  const title = hit.Title || "Untitled Vacancy";
  const employer =
    hit.EmployerName || hit.Employer?.Name || hit.Owner?.Name || "";
  const description = stripHtml(hit.GeneralDescription);
  const salary = hit.Salary;
  const level =
    hit.ApprenticeshipLevel || hit.Level?.ApprenticeshipType || "";
  const closingDate = hit.ClosingDate;
  const url = hit.UcasVacancyUrl || hit.VacancyUrl || "#";
  const location =
    hit.Addresses?.map((a) => a.Region || a.Locality)
      .filter(Boolean)
      .join(", ") || "";
  const daysLeft = getDaysUntil(closingDate);
  const isClosed = daysLeft !== null && daysLeft < 0;
  const isPromoted = hit.Promoted;

  return (
    <article
      className={`group relative bg-surface-container-lowest rounded-xl border transition-all hover:shadow-lg ${
        isPromoted
          ? "border-primary/40 hover:border-primary"
          : "border-outline-variant hover:border-outline"
      } ${isClosed ? "opacity-60" : ""}`}
    >
      {isPromoted && (
        <div className="absolute top-sm left-sm z-10">
          <span className="text-label-sm text-primary bg-primary-container px-xs py-base rounded-full font-medium">
            Promoted
          </span>
        </div>
      )}

      <div className="absolute top-sm right-sm z-10">
        <BookmarkButton id={hit.objectID} />
      </div>

      <div className="p-sm pt-lg">
        <div className="flex items-start gap-xs mb-xs">
          <span className="material-symbols-outlined text-secondary mt-1 shrink-0">
            work
          </span>
          <div className="min-w-0">
            <h3 className="font-headline-md text-headline-md text-on-surface group-hover:text-primary transition-colors line-clamp-2">
              {title}
            </h3>
            {employer && (
              <p className="text-label-sm text-secondary font-medium mt-base">
                {employer}
              </p>
            )}
          </div>
        </div>

        {description && (
          <p className="text-body-md text-on-surface-variant line-clamp-2 mb-sm">
            {description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-xs mb-sm">
          {salary && (
            <span className="inline-flex items-center gap-xs text-label-sm text-on-surface-variant bg-surface-container-high px-xs py-base rounded-full">
              <span className="material-symbols-outlined text-body-md">
                payments
              </span>
              {salary}
            </span>
          )}
          {level && (
            <span className="inline-flex items-center gap-xs text-label-sm text-on-surface-variant bg-surface-container-high px-xs py-base rounded-full">
              <span className="material-symbols-outlined text-body-md">
                school
              </span>
              {level}
            </span>
          )}
          {location && (
            <span className="inline-flex items-center gap-xs text-label-sm text-on-surface-variant bg-surface-container-high px-xs py-base rounded-full">
              <span className="material-symbols-outlined text-body-md">
                location_on
              </span>
              {location}
            </span>
          )}
          <ClosingBadge days={daysLeft} />
        </div>

        <div className="flex items-center justify-between pt-xs border-t border-outline-variant">
          {closingDate && (
            <span className="text-label-sm text-on-surface-variant">
              Closes {formatDate(closingDate)}
            </span>
          )}
          {!isClosed ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-xs text-label-sm text-primary font-medium hover:underline"
            >
              Apply on UCAS
              <span className="material-symbols-outlined text-body-md">
                open_in_new
              </span>
            </a>
          ) : (
            <span className="text-label-sm text-error">Vacancy closed</span>
          )}
        </div>
      </div>
    </article>
  );
}
