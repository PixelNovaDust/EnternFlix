export interface SeekSpriteCue {
  startSec: number;
  endSec: number;
  /** e.g. sprite.jpg#xywh=0,0,160,90 */
  fragment: string;
}

function parseTimestamp(line: string): number | null {
  const match = line.trim().match(
    /(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?/,
  );
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const ms = match[4] ? Number(match[4].padEnd(3, "0")) : 0;
  return hours * 3600 + minutes * 60 + seconds + ms / 1000;
}

export function parseSpriteVtt(vttText: string): SeekSpriteCue[] {
  const cues: SeekSpriteCue[] = [];
  const blocks = vttText.replace(/\r\n/g, "\n").split(/\n\n+/);

  for (const block of blocks) {
    const lines = block.split("\n").filter(Boolean);
    if (lines.length < 2) continue;
    const timingIdx = lines.findIndex((l) => l.includes("-->"));
    if (timingIdx < 0) continue;
    const [startRaw, endRaw] = lines[timingIdx]!.split("-->").map((s) => s.trim());
    const startSec = parseTimestamp(startRaw ?? "");
    const endSec = parseTimestamp(endRaw?.split(" ")[0] ?? "");
    const payload = lines.slice(timingIdx + 1).join("").trim();
    if (startSec === null || endSec === null || !payload) continue;
    cues.push({ startSec, endSec, fragment: payload });
  }

  return cues;
}

export function pickSpriteCue(
  cues: SeekSpriteCue[],
  timeSec: number,
): SeekSpriteCue | undefined {
  return cues.find((cue) => timeSec >= cue.startSec && timeSec < cue.endSec);
}

export function spriteBackgroundPosition(
  fragment: string,
): { imageUrl: string; x: number; y: number; w: number; h: number } | null {
  const [imagePart, coordsPart] = fragment.split("#xywh=");
  if (!imagePart || !coordsPart) return null;
  const parts = coordsPart.split(",").map((n) => Number(n.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return null;
  const [x, y, w, h] = parts;
  return { imageUrl: imagePart, x: x!, y: y!, w: w!, h: h! };
}