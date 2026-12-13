import { HOOK_MAP } from "@/constants/hookMap";

/**
 * Resolves a browse row hook name to the corresponding discover query hook.
 * Always invokes a stable hook (defaults to latest release) to satisfy the Rules of Hooks.
 */
export function useDiscoverRow(hookName: string) {
  const useHook = HOOK_MAP[hookName] ?? HOOK_MAP.latestRelease;
  return useHook();
}