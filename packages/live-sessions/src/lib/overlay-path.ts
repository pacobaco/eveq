export function isLiveOverlayPath(pathname: string): boolean {
  const bare = pathname.split("?")[0] || "";
  return bare === "/live/overlay" || bare.startsWith("/live/overlay/");
}

export function isEmbedPath(pathname: string): boolean {
  const bare = pathname.split("?")[0] || "";
  return bare === "/embed" || bare.startsWith("/embed/");
}

export function isNoIndexPath(pathname: string): boolean {
  const bare = pathname.split("?")[0] || "";
  return (
    isLiveOverlayPath(bare) ||
    isEmbedPath(bare) ||
    bare === "/live/admin" ||
    bare.startsWith("/live/admin/")
  );
}
