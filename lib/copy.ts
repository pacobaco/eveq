import { readBrand } from 'eveq/brand';

/** English copy for the standalone app. Brand name is interpolated at render time. */
export function liveCopy() {
  const brand = readBrand();
  return {
    brand,
    kicker: 'Daily Live Session',
    h1: `${brand.name}, live.`,
    lede: 'A daily streaming session from OBS. Watch here, talk in Discord, and come back later for the replay and the saved chat.',
    playerTitle: `${brand.name} live session`,
  };
}
