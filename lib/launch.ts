/** Launch-kit copy for the Own your stage landing page. */

export const LAUNCH_KICKER = 'rad rebel launch kit';
export const LAUNCH_HEADLINE = 'Own your stage';
export const LAUNCH_LEDE =
  'eveq is a live-sessions kit for players who would rather run the night themselves: player, chat, archive, lessons, and OBS overlays on a host you control.';

export const MANIFESTO_TITLE = 'The short manifesto';

export const MANIFESTO_LINES = [
  'The room is yours. The camera is yours. The night is yours.',
  'Renting a stage from a platform is optional. Owning the page, the overlay, and the archive is the point.',
  'Set the channel. Keep the keys. If the stream is dark, the page says so.',
  'No fake crowd. No invented numbers. No landlord copy on the flyer.',
  'Cut, paste, go live. Then keep the tape.',
] as const;

export const EMBED_PATH = '/embed/player';

export function landingEmbedTitle(brandName: string): string {
  return `${brandName} live embed`;
}
