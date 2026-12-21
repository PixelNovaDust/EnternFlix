import { useEffect, useState } from "react";
import type { PlaybackSeekSprite } from "@/types/playback";
import { resolveMediaUrl } from "@/utils/videoHelpers";
import {
  parseSpriteVtt,
  pickSpriteCue,
  spriteBackgroundPosition,
  type SeekSpriteCue,
} from "@/utils/spriteVtt";

export interface SeekSpritePreview {
  imageUrl: string;
  backgroundPosition: string;
  backgroundSize: string;
  width: number;
  height: number;
}

export function useSeekSprite(
  sprite: PlaybackSeekSprite | undefined,
  hoverTimeSec: number,
  visible: boolean,
): SeekSpritePreview | null {
  const [cues, setCues] = useState<SeekSpriteCue[]>([]);
  const [sheetSize, setSheetSize] = useState<{ w: number; h: number } | null>(
    null,
  );

  useEffect(() => {
    if (!sprite?.vttUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear stale sprite cues when source disappears
      setCues([]);
      return;
    }
    const vttUrl = resolveMediaUrl(sprite.vttUrl);
    const controller = new AbortController();
    void fetch(vttUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Sprite VTT failed (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (!controller.signal.aborted) setCues(parseSpriteVtt(text));
      })
      .catch(() => {
        if (!controller.signal.aborted) setCues([]);
      });
    return () => {
      controller.abort();
    };
  }, [sprite?.vttUrl]);

  useEffect(() => {
    if (!sprite?.imageUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear stale sprite dimensions when source disappears
      setSheetSize(null);
      return;
    }
    const imageUrl = resolveMediaUrl(sprite.imageUrl);
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setSheetSize({ w: img.naturalWidth, h: img.naturalHeight });
      }
    };
    img.onerror = () => {
      if (!cancelled) setSheetSize(null);
    };
    img.src = imageUrl;
    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [sprite?.imageUrl]);

  if (!visible || !sprite?.imageUrl || cues.length === 0 || hoverTimeSec < 0) {
    return null;
  }

  const cue = pickSpriteCue(cues, hoverTimeSec);
  if (!cue) return null;

  const parsed = spriteBackgroundPosition(cue.fragment);
  if (!parsed) return null;

  const sheetUrl = resolveMediaUrl(sprite.imageUrl);
  const sheetW = sheetSize?.w ?? parsed.w * 10;
  const sheetH = sheetSize?.h ?? parsed.h * 10;

  return {
    imageUrl: sheetUrl,
    width: parsed.w,
    height: parsed.h,
    backgroundPosition: `-${parsed.x}px -${parsed.y}px`,
    backgroundSize: `${sheetW}px ${sheetH}px`,
  };
}