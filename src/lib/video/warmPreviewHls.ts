/** Preload hls.js once so first preview does not wait on the dynamic import. */
export function warmPreviewHlsModule(): void {
  void import("hls.js");
}