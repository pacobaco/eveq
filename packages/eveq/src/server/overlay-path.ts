export function isLiveOverlayPath(pathname: string): boolean {
  const bare = pathname.split("?")[0] || "";
  return bare === "/live/overlay" || bare.startsWith("/live/overlay/");
}
