"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/utils/cn";
import SearchField, { SearchIcon } from "@/components/UI/SearchField";
import { MIN_GLOBAL_SEARCH_QUERY_LENGTH } from "@/hooks/api/useGlobalSearch";

const SEARCH_PATH = "/browse/search";
const QUERY_PARAM = "q";

const SEARCH_WIDTH_MOTION =
  "transition-[width] duration-300 ease-in-out";

const SEARCH_EXPANDED_WIDTH_CLASS =
  "w-[min(100%,14rem)] sm:w-64 md:w-72 lg:w-80";

export default function NavbarSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLFormElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState("");

  const isSearchRoute = pathname?.startsWith(SEARCH_PATH) ?? false;

  const collapse = useCallback(() => {
    setExpanded(false);
    inputRef.current?.blur();
  }, []);

  const expand = useCallback(() => {
    setExpanded(true);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (wrapRef.current?.contains(target)) return;
      collapse();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true);
  }, [expanded, collapse]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        collapse();
        if (!isSearchRoute) {
          setDraft("");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded, isSearchRoute, collapse]);

  const goToSearch = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (trimmed.length < MIN_GLOBAL_SEARCH_QUERY_LENGTH) return;
      const params = new URLSearchParams();
      params.set(QUERY_PARAM, trimmed);
      router.push(`${SEARCH_PATH}?${params.toString()}`);
      setDraft("");
      setExpanded(true);
    },
    [router],
  );

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!expanded) {
        expand();
        return;
      }
      goToSearch(draft);
    },
    [draft, expanded, expand, goToSearch],
  );

  return (
    <form
      ref={wrapRef}
      onSubmit={handleSubmit}
      className={cn(
        "flex h-9 shrink-0 items-center sm:h-10",
        SEARCH_WIDTH_MOTION,
        expanded ? SEARCH_EXPANDED_WIDTH_CLASS : "w-9 sm:w-10",
      )}
    >
      {expanded ? (
        <>
          <label className="sr-only" htmlFor="navbar-search-input">
            Search titles and performers
          </label>
          <SearchField
            ref={inputRef}
            id="navbar-search-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search for performer or title"
            minSearchLength={MIN_GLOBAL_SEARCH_QUERY_LENGTH}
            searchButtonLabel="Search"
            tabIndex={0}
            aria-expanded
            inputClassName="py-2 pl-2.5 pr-0.5 text-sm sm:text-[15px]"
            className="h-full w-full min-w-0"
          />
        </>
      ) : (
        <button
          type="button"
          onClick={expand}
          aria-label="Open search"
          aria-expanded={false}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-200 hover:bg-zinc-800/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:h-10 sm:w-10"
        >
          <SearchIcon className="h-5 w-5 shrink-0" />
        </button>
      )}
    </form>
  );
}