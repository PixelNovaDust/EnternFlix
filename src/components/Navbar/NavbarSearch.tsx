"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/utils/cn";
import SearchField, { SearchIcon } from "@/components/UI/SearchField";
import { useGlobalSearch } from "@/hooks/api/useGlobalSearch";

const SEARCH_PATH = "/browse/search";
const QUERY_PARAM = "q";
const DEBOUNCE_MS = 300;

export default function NavbarSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const urlSearchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLFormElement>(null);
  const lastAutoNavQueryRef = useRef<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState("");
  const [debouncedDraft, setDebouncedDraft] = useState("");

  const isSearchRoute = pathname?.startsWith(SEARCH_PATH) ?? false;
  const urlQuery = urlSearchParams.get(QUERY_PARAM) ?? "";

  useEffect(() => {
    if (!isSearchRoute) return;
    setDraft(urlQuery);
    setExpanded(true);
  }, [isSearchRoute, urlQuery]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedDraft(draft.trim());
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [draft]);

  useEffect(() => {
    if (debouncedDraft !== lastAutoNavQueryRef.current) {
      lastAutoNavQueryRef.current = null;
    }
  }, [debouncedDraft]);

  const { data, isFetching, isFetched } = useGlobalSearch(debouncedDraft, {
    enabled: expanded && debouncedDraft.length > 0,
  });

  useEffect(() => {
    if (!expanded || debouncedDraft.length === 0) return;
    if (isFetching || !isFetched || !data) return;

    const hasResults =
      (data.contents?.length ?? 0) > 0 || (data.persons?.length ?? 0) > 0;
    if (!hasResults) return;

    if (urlQuery === debouncedDraft && isSearchRoute) return;
    if (lastAutoNavQueryRef.current === debouncedDraft) return;

    lastAutoNavQueryRef.current = debouncedDraft;
    const params = new URLSearchParams();
    params.set(QUERY_PARAM, debouncedDraft);
    const href = `${SEARCH_PATH}?${params.toString()}`;
    if (isSearchRoute) {
      router.replace(href);
    } else {
      router.push(href);
    }
  }, [
    data,
    debouncedDraft,
    expanded,
    isFetched,
    isFetching,
    isSearchRoute,
    router,
    urlQuery,
  ]);

  useEffect(() => {
    if (!expanded) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapRef.current?.contains(target)) return;
      if (!isSearchRoute) {
        setExpanded(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [expanded, isSearchRoute]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSearchRoute) {
        setExpanded(false);
        setDraft("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded, isSearchRoute]);

  const goToSearch = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      const params = new URLSearchParams();
      if (trimmed) params.set(QUERY_PARAM, trimmed);
      const href = params.size
        ? `${SEARCH_PATH}?${params.toString()}`
        : SEARCH_PATH;
      router.push(href);
      setExpanded(true);
      lastAutoNavQueryRef.current = trimmed || null;
    },
    [router],
  );

  const handleExpand = useCallback(() => {
    setExpanded(true);
  }, []);

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!expanded) {
        setExpanded(true);
        return;
      }
      goToSearch(draft);
    },
    [draft, expanded, goToSearch],
  );

  return (
    <form
      ref={wrapRef}
      onSubmit={handleSubmit}
      className={cn(
        "flex h-8 min-w-0 max-w-full items-center justify-end overflow-hidden transition-[width] duration-300 ease-out",
        expanded
          ? "w-[min(100%,12rem)] sm:w-56 md:w-64"
          : "w-8",
      )}
    >
      <div
        className={cn(
          "min-w-0 overflow-hidden transition-[opacity,width] duration-300 ease-out",
          expanded
            ? "w-full opacity-100"
            : "pointer-events-none w-0 opacity-0",
        )}
        aria-hidden={!expanded}
      >
        <label className="sr-only" htmlFor="navbar-search-input">
          Search titles and performers
        </label>
        <SearchField
          ref={inputRef}
          id="navbar-search-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Search…"
          searchButtonLabel="Search"
          tabIndex={expanded ? 0 : -1}
          aria-expanded={expanded}
        />
      </div>
      {!expanded ? (
        <button
          type="button"
          onClick={handleExpand}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-200 transition-colors hover:bg-zinc-800/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          aria-label="Open search"
          aria-expanded={false}
        >
          <SearchIcon className="h-5 w-5" />
        </button>
      ) : null}
    </form>
  );
}