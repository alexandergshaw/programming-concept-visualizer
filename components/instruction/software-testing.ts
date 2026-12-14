import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'user-acceptance-testing': {
    principle:
      'An acceptance criterion states a result a user needs. Compute the expected outcome independently and compare it with the interface.',
    worked:
      'Three items at $1.25 should total $3.75. A checkout showing $3.80 fails even if the order button works.',
    cue: 'The cart has two items at $2.95 each and no extra charges. Multiply the price in cents and compare it with the actual total.',
  },
  'operation-testing': {
    principle:
      'An operational test checks service behavior under stated conditions. A response time target sets a maximum wait at each load.',
    worked: 'With a 400 ms maximum, 350 ms passes and 420 ms fails. Equality at 400 ms also passes.',
    cue: 'The target is at most 500 ms. Compare each observed time with that limit before comparing visitor counts.',
  },
};
export default notes;
