import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  annotations: {
    principle:
      'A type annotation declares what kind of value a variable accepts. The checker compares the assigned value with that requirement before the program runs.',
    worked:
      '`let price: number = 8` passes. `let price: number = "8"` fails because quoted digits form a string and an annotation does not convert them.',
    cue: 'Find the type after the colon. Compare it with the value on the right, paying attention to quotation marks.',
  },
  narrowing: {
    principle:
      'A union allows several types. A successful runtime check narrows the possibilities inside that branch so the correct methods are available.',
    worked:
      'In a string-or-number function, `typeof "a"` selects the text branch and uppercase gives A. A numeric 5 takes the other branch and one decimal place gives 5.0.',
    cue: 'Check the argument’s type first. Follow only the matching branch of the conditional.',
  },
  'optional-properties': {
    principle:
      'A question mark after a property name allows that field to be omitted. Reading a missing field returns undefined, which can trigger a default.',
    worked:
      'With `name ?? "Guest"`, an absent name yields Guest. An empty string stays empty because it is a present string value.',
    cue: 'Look inside the supplied object for tag. Use the fallback only for a missing, undefined or null value.',
  },
};
export default notes;
