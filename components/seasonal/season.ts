export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
export type Hemisphere = 'north' | 'south';
export type SeasonalMode = 'animated' | 'still' | 'off';

const SEASONS = ['winter', 'spring', 'summer', 'autumn'] as const;

export function seasonOn(date: Date, hemisphere: Hemisphere): Season {
  const phase = hemisphere === 'south' ? 6 : 0;
  return SEASONS[Math.floor(((date.getMonth() + phase + 1) % 12) / 3)];
}

export const seasonalNames: Record<Season, string> = {
  winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn',
};

export const sceneActions: Record<Season, string> = {
  winter: 'Stir the flurries', spring: 'Call the squirrel',
  summer: 'Wake the fireflies', autumn: 'Send a gust',
};
