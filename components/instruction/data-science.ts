import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  clean: {
    principle:
      'An average depends on how many observations you count. Substituting zero for missing data adds an observation even when the sum stays unchanged.',
    worked:
      'For `6, blank, 0`, the two measured values average `6 ÷ 2 = 3`. Filling the blank with zero gives `6 ÷ 3 = 2`.',
    cue: 'Cross out blanks and question marks. Keep measured zeros. Count the remaining numbers before dividing.',
  },
  summary: {
    principle:
      'The mean uses every value’s magnitude. The median depends on position after sorting, so it resists an unusually long wait.',
    worked:
      'For `1, 3, 5` both measures are 3. Replacing 5 with 26 moves the mean to 10 while the middle value stays 3.',
    cue: 'Mark the middle position first. For each change, check whether that position’s value or only the sum changed.',
  },
  filter: {
    principle:
      'A filter is a true-or-false test for each item. A numeric sort then compares the values that survived.',
    worked:
      'Under `time ≥ 6`, the list `11, 2, 6` becomes `11, 6`. Sorting from smallest to largest gives `6, 11`.',
    cue: 'Read “at least” as including equality. Test each time against 5 before rearranging anything.',
  },
  groups: {
    principle:
      'Each bar represents a group of observations that share a label after cleaning. Adding an observation to a group increases its bar by one.',
    worked:
      'After trimming spaces and lowercasing, `Tan, tan, teal` gives tan two marks and teal one. Changing tan to tans adds a separate spelling.',
    cue: 'Write each cleaned label once. Add one tally for each occurrence, skipping empty entries.',
  },
  compare: {
    principle:
      'A count measures how many succeeded. A rate measures how much of each group succeeded, so it accounts for different group sizes.',
    worked:
      'Eight successes in ten attempts gives 80%. Twelve in twenty gives 60%. The larger count has the smaller share because the group is twice as large.',
    cue: 'Pair each count with its own total. Check for zero totals first, then compare percentages calculated with the same units.',
  },
};
export default notes;
