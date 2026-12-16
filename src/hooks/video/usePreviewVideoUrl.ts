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
  playbackPreviewPath?: string | null,
): string | null {
  const assetsKey = previewAssetsFingerprint(content?.assets);
  const playbackPreviewKey = playbackPreviewPath?.trim() ?? "";

  const path = useMemo(() => {
    if (!enabled) return null;
    return resolvePreviewVideoPathFromContent(
      content,
      playbackPreviewKey || null,
    );
  }, [
    enabled,
    content,
    content?.id,
    content?.contentType,
    assetsKey,
    playbackPreviewKey,
  ]);

  return useMemo(
    () => (path ? constructVideoUrl(path) : null),
    [path],
  );
}