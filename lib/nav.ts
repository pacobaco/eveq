/** Standalone eveq nav. Live links stay hidden while LIVE_SESSIONS_ENABLED is off. */
export const eveqNav = [
  { label: 'Live', href: '/live' },
  { label: 'Archive', href: '/live/archive' },
  { label: 'Lessons', href: '/live/lessons' },
] as const;

export function visibleNav(liveEnabled: boolean) {
  return liveEnabled ? [...eveqNav] : [];
}
