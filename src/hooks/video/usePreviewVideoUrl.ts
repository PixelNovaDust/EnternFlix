import { useMemo } from "react";
import {
  constructVideoUrl,
  previewAssetsFingerprint,
  resolvePreviewVideoPathFromContent,
  type PreviewVideoContent,
} from "@/utils/videoHelpers";

export type { PreviewVideoContent };

/**
 * Resolves preview video URL using the same asset priority everywhere
 * (banner, hover card, title dialog): TRAILER → TEASER → CLIP → PREVIEW → BTS.
 */
export function usePreviewVideoUrl(
  content: PreviewVideoContent | null | undefined,
  enabled: boolean = true,
): string | null {
  const assetsKey = previewAssetsFingerprint(content?.assets);

  const path = useMemo(() => {
    if (!enabled) return null;
    return resolvePreviewVideoPathFromContent(content);
  }, [enabled, content, content?.id, content?.contentType, assetsKey]);

  return useMemo(
    () => (path ? constructVideoUrl(path) : null),
    [path],
  );
}