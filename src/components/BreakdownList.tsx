"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/site";
import { plainText, promptCount } from "@/lib/body";
import { breakdownHref, catOf, fmtDate, isPdf, readMins } from "@/lib/format";
import { deleteBreakdown } from "@/lib/admin-actions";
import type { Breakdown } from "@/lib/types";
import { Arrow } from "./Arrow";
import { ConfirmButton } from "./ConfirmButton";
import { Pager } from "./Pager";

/** How many breakdowns each page of the list shows. */
const PER_PAGE = 10;

function SmartLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  if (href.startsWith("/"))
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function BreakdownList({ posts, isAdmin, error }: { posts: Breakdown[]; isAdmin: boolean; error: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const headRef = useRef<HTMLHeadingElement>(null);
  const [cat, setCat] = useState<string>("All");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (cat === "All" || catOf(p) === cat) &&
        (!q || [p.title, p.description, plainText(p.body), p.tags.join(" "), p.category].join(" ").toLowerCase().includes(q)),
    );
  }, [posts, cat, query]);

  // Only offer categories that have posts, and skip the row entirely when there's nothing to choose between.
  const used = CATEGORIES.filter((c) => posts.some((p) => catOf(p) === c));
  const showChips = used.length > 1;

  // The page number lives in the link (?page=2), so Back from a breakdown returns to the same page.
  // A number past the end (say a post was deleted) shows the last page; anything else shows page 1.
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const asked = Number.parseInt(params.get("page") ?? "", 10);
  const page = asked > 1 ? Math.min(asked, pages) : 1;
  const onPage = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const count =
    pages > 1
      ? `${(page - 1) * PER_PAGE + 1}–${(page - 1) * PER_PAGE + onPage.length} of ${shown.length}`
      : `${shown.length} ${shown.length === 1 ? "breakdown" : "breakdowns"}`;

  const hrefFor = (n: number) => {
    const next = new URLSearchParams(params.toString());
    if (n > 1) next.set("page", String(n));
    else next.delete("page");
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const goToPage = (n: number) => {
    window.history.pushState(null, "", hrefFor(n));
    // Start the new page from the top of the list, and take keyboard and screen reader focus there too.
    headRef.current?.focus({ preventScroll: true });
    headRef.current?.scrollIntoView({ block: "start" });
  };

  // Changing the category or the search starts again from page 1.
  const toFirstPage = () => {
    if (params.has("page")) window.history.replaceState(null, "", hrefFor(1));
  };
  const pick = (c: string) => {
    setCat(c);
    toFirstPage();
  };
  const search = (q: string) => {
    setQuery(q);
    toFirstPage();
  };
  const reset = () => {
    setCat("All");
    setQuery("");
    toFirstPage();
  };

  return (
    <>
      <div className="searchbox">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          placeholder="Search prompts, tools and tips…"
          aria-label="Search prompts, tools and tips"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {showChips && (
        <div className="chips" role="group" aria-label="Filter by category">
          {["All", ...used].map((c) => (
            <button key={c} className="chip" type="button" aria-pressed={cat === c} onClick={() => pick(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="listhead">
        <h2 ref={headRef} tabIndex={-1}>
          Latest breakdowns
        </h2>
        <span className="listhead-r">
          {isAdmin && (
            <Link className="new" href="/admin">
              + New breakdown
            </Link>
          )}
          {/* Announced to screen readers when a search, filter or page changes what's listed. */}
          <span role="status">{count}</span>
        </span>
      </div>

      <div>
        {error === "not-configured" ? (
          <p className="empty">Breakdowns aren&apos;t available right now. Check back soon.</p>
        ) : error ? (
          <p className="empty">Breakdowns couldn&apos;t load right now. Refresh to try again.</p>
        ) : !posts.length ? (
          <p className="empty">
            {isAdmin ? (
              <>
                No breakdowns yet. <Link href="/admin">Publish your first one</Link>.
              </>
            ) : (
              "The first breakdowns land here soon."
            )}
          </p>
        ) : !shown.length ? (
          <p className="empty">
            Nothing matches that.{" "}
            <button type="button" className="linkish" onClick={reset}>
              Show all breakdowns
            </button>
          </p>
        ) : (
          onPage.map((p) => {
            const href = breakdownHref(p);
            const pdfs = p.files.filter(isPdf).length;
            const action = p.body ? "Read" : pdfs ? "View PDF" : p.files.length ? "View" : "Open";
            const prompts = promptCount(p.body);
            const category = catOf(p);
            const tags = p.tags.filter((t) => t.trim().toLowerCase() !== category.toLowerCase());
            return (
              <article className="post" key={p.id}>
                <div className="meta">
                  <span className="pill">{category}</span>
                  {tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <h3>{href ? <SmartLink href={href}>{p.title}</SmartLink> : p.title}</h3>
                {p.description && <p className="ex">{p.description}</p>}
                <div className="foot">
                  <span>
                    {fmtDate(p.created_at)}
                    {p.body ? ` · ${readMins(p)} min read` : ""}
                    {pdfs ? ` · ${pdfs} ${pdfs === 1 ? "PDF" : "PDFs"}` : ""}
                    {prompts ? (
                      <>
                        {" · "}
                        <span className="has-prompt">
                          {prompts === 1 ? "Prompt to copy" : `${prompts} prompts to copy`}
                        </span>
                      </>
                    ) : null}
                  </span>
                  <span className="foot-r">
                    {isAdmin && (
                      <Link className="edit" href={`/breakdowns/${p.slug}/edit`}>
                        Edit
                      </Link>
                    )}
                    {isAdmin && (
                      <ConfirmButton
                        label="Delete"
                        question="Delete for everyone?"
                        confirmLabel="Delete"
                        busyLabel="Deleting…"
                        onConfirm={async () => {
                          await deleteBreakdown(
                            p.id,
                            p.files.map((f) => f.path),
                          );
                          router.refresh();
                        }}
                      />
                    )}
                    {href && (
                      <SmartLink href={href} className="read">
                        {action} <Arrow />
                      </SmartLink>
                    )}
                  </span>
                </div>
              </article>
            );
          })
        )}
      </div>

      {pages > 1 && <Pager page={page} pages={pages} label="Pages of breakdowns" hrefFor={hrefFor} onGo={goToPage} />}
    </>
  );
}
