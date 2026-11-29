import { Arrow } from "./Arrow";

/**
 * Which page numbers to show: the first and last page, the current one, and gaps (null) between.
 * Past five pages it's always five slots, so the row keeps the same width and fits on a phone.
 */
export function pageItems(page: number, pages: number): (number | null)[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, null, pages];
  if (page >= pages - 2) return [1, null, pages - 2, pages - 1, pages];
  return [1, null, page, null, pages];
}

type Props = {
  page: number;
  pages: number;
  label: string;
  hrefFor: (page: number) => string;
  onGo: (page: number) => void;
};

/** Page numbers with Newer / Older steps. Real links, so a page can still open in a new tab. */
export function Pager({ page, pages, label, hrefFor, onGo }: Props) {
  const go = (n: number) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (n !== page) onGo(n);
  };

  return (
    <nav className="pager" aria-label={label}>
      {page > 1 ? (
        <a className="pager-step prev" href={hrefFor(page - 1)} aria-label="Newer breakdowns" onClick={go(page - 1)}>
          <Arrow />
          <span className="pager-word">Newer</span>
        </a>
      ) : (
        <span className="pager-step prev is-off" aria-hidden="true">
          <Arrow />
          <span className="pager-word">Newer</span>
        </span>
      )}

      <ol>
        {pageItems(page, pages).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} className="pager-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              <a href={hrefFor(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={go(n)}>
                {n}
              </a>
            </li>
          ),
        )}
      </ol>

      {page < pages ? (
        <a className="pager-step next" href={hrefFor(page + 1)} aria-label="Older breakdowns" onClick={go(page + 1)}>
          <span className="pager-word">Older</span>
          <Arrow />
        </a>
      ) : (
        <span className="pager-step next is-off" aria-hidden="true">
          <span className="pager-word">Older</span>
          <Arrow />
        </span>
      )}
    </nav>
  );
}
