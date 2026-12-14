import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  request: {
    principle:
      'The method tells the server what to do. The path identifies the collection and the specific item. A successful read returns a status and a body containing the requested data.',
    worked:
      'In a collection with pen 5, `GET /pens/5` returns `200` and the pen’s details. Changing 5 to an absent ID returns `404` while the method stays GET.',
    cue: 'The stored colors are `1 → blue` and `2 → green`. Match the last part of the path to an ID, then read the name from that record.',
  },
  status: {
    principle:
      'This server uses `400` for invalid input, `404` for a well-formed ID missing from the collection and `200` for a match. Each result tells you how far the request got.',
    worked:
      'In a catalog containing only item 7, `/items/x` fails the number check (400). `/items/8` passes that check but misses in storage (404). `/items/7` succeeds (200).',
    cue: 'Check for a positive integer written without leading zeros. Only then compare it with the two stored color IDs, 1 and 2.',
  },
  json: {
    principle:
      'An HTTP status describes the exchange. The app still has to select a valid position in the returned list and a field on that item.',
    worked:
      'For `{"sizes":[{"cm":4},{"cm":9}]}`, `sizes[1].cm` selects the second object, then reads 9. Index 2 is past the end even if the response was successful.',
    cue: 'The list is `[{id: 1, name: "blue"}, {id: 2, name: "green"}]`. Count positions from 0 and then read the selected field.',
  },
  pagination: {
    principle:
      'Use `(page − 1) × page size` to find how many matching items to skip. Take up to one page of the remaining matches.',
    worked:
      'With matches `[3, 6, 9, 12]` and room for three per page, page 2 skips three. Only 12 remains, so one item arrives.',
    cue: 'Write down the odd or even numbers from 1 to 10 first. Cross out the skipped matches before counting items on the page.',
  },
  methods: {
    principle:
      'Receiving confirmation and saving a record are separate events. A timeout leaves the outcome uncertain. A retry key lets this API recognize repeated attempts at the same write.',
    worked:
      'Start with four records and send two identical requests. Two reads leave four. Two ordinary creates leave six. Two creates with the same retry key leave five.',
    cue: 'Each trial starts with two records. Count how many distinct writes the server accepts, even when a reply never reaches the caller.',
  },
};
export default notes;
