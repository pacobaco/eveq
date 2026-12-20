import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { readLiveBrand } from "@/lib/live/brand";

export const liveNav = [
  { label: "Live", href: "/live" },
  { label: "Archive", href: "/live/archive" },
  { label: "Lessons", href: "/live/lessons" },
];

export function visibleNav(liveEnabled: boolean) {
  return liveEnabled ? liveNav : liveNav.filter((item) => item.href !== "/live");
}

export function siteBrand() {
  return readLiveBrand();
}

export function liveNavEnabled() {
  return isLiveSessionsEnabled();
}
