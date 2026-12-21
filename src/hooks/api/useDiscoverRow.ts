import { DISCOVER_ROW_PARAMS } from "@/constants/hookMap";
import { useDiscover } from "@/hooks/api/useMovies";

/**
 * Resolves a browse row hook name to the corresponding discover query.
 * Always invokes `useDiscover` unconditionally to satisfy the Rules of Hooks.
 */
export function useDiscoverRow(hookName: string) {
  const params =
    DISCOVER_ROW_PARAMS[hookName] ?? DISCOVER_ROW_PARAMS.latestRelease;
  return useDiscover(params.type, params.content);
}