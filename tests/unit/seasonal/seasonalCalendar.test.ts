import { seasonOn, type Season } from '@/components/seasonal/season';

const expectedMonths: ReadonlyArray<readonly [string, Season, Season]> = [
  ['January', 'winter', 'summer'],
  ['February', 'winter', 'summer'],
  ['March', 'spring', 'autumn'],
  ['April', 'spring', 'autumn'],
  ['May', 'spring', 'autumn'],
  ['June', 'summer', 'winter'],
  ['July', 'summer', 'winter'],
  ['August', 'summer', 'winter'],
  ['September', 'autumn', 'spring'],
  ['October', 'autumn', 'spring'],
  ['November', 'autumn', 'spring'],
  ['December', 'winter', 'summer'],
];

describe('meteorological season by local calendar', () => {
  it.each(expectedMonths.map(([label, north, south], month) => ({ label, month, north, south })))(
    'maps $label independently for both hemispheres',
    ({ month, north, south }) => {
      const localNoon = new Date(2026, month, 15, 12);
      expect(seasonOn(localNoon, 'north')).toBe(north);
      expect(seasonOn(localNoon, 'south')).toBe(south);
    },
  );

  it.each([
    { month: 2, northBefore: 'winter', northAfter: 'spring', southBefore: 'summer', southAfter: 'autumn' },
    { month: 5, northBefore: 'spring', northAfter: 'summer', southBefore: 'autumn', southAfter: 'winter' },
    { month: 8, northBefore: 'summer', northAfter: 'autumn', southBefore: 'winter', southAfter: 'spring' },
    { month: 11, northBefore: 'autumn', northAfter: 'winter', southBefore: 'spring', southAfter: 'summer' },
  ])('changes at the first local moment of month $month', ({ month, northBefore, northAfter, southBefore, southAfter }) => {
    const atMidnight = new Date(2026, month, 1);
    const justBefore = new Date(atMidnight.getTime() - 1);
    expect(seasonOn(justBefore, 'north')).toBe(northBefore);
    expect(seasonOn(atMidnight, 'north')).toBe(northAfter);
    expect(seasonOn(justBefore, 'south')).toBe(southBefore);
    expect(seasonOn(atMidnight, 'south')).toBe(southAfter);
  });
});
