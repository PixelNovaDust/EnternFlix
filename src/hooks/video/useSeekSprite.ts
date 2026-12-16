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
      setCues([]);
      return;
    }
    const vttUrl = resolveMediaUrl(sprite.vttUrl);
    let cancelled = false;
    void fetch(vttUrl)
      .then((res) => res.text())
      .then((text) => {
        if (!cancelled) setCues(parseSpriteVtt(text));
      })
      .catch(() => {
        if (!cancelled) setCues([]);
      });
    return () => {
      cancelled = true;
    };
  }, [sprite?.vttUrl]);

  useEffect(() => {
    if (!sprite?.imageUrl) {
      setSheetSize(null);
      return;
    }
    const imageUrl = resolveMediaUrl(sprite.imageUrl);
    const img = new Image();
    img.onload = () => {
      setSheetSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = imageUrl;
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