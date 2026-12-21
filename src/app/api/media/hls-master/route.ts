import { NextResponse } from "next/server";
import { buildHlsMasterPlaylistResponse } from "@/lib/video/ladderRefineService";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const path = params.get("path")?.trim() ?? "";

  const result = await buildHlsMasterPlaylistResponse(
    path,
    fetch,
    request.signal,
  );
  if (!result.ok) {
    return NextResponse.json(
      { error: result.message },
      { status: result.status },
    );
  }

  return new NextResponse(result.body, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.apple.mpegurl",
      "Cache-Control": result.cacheControl,
    },
  });
}