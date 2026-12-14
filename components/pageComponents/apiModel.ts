export const palette = [
  { id: 1, name: 'blue' },
  { id: 2, name: 'green' },
];
export const numbers = Array.from({ length: 10 }, (_, i) => i + 1);
export const methods = ['GET', 'POST', 'POST + retry key'] as const;
export const scenarios: Record<
  string,
  {
    question: string;
    intro: string;
    label: string;
    presets: string[];
    challenge: [string, string[], number, string];
  }
> = {
  request: {
    question: 'How does a number in a URL turn into a color on a screen?',
    intro:
      'An API is an agreement between programs. A color picker asks for one record. GET says “read” and /colors/2 identifies which record. The server sends data back. The picker decides how to draw it.',
    label: 'Color ID',
    presets: ['1', '3', '2'],
    challenge: [
      'You want the green swatch. Which part of GET /colors/1 should change?',
      ['The method', 'The final path segment', 'The response header'],
      1,
      'The green record has ID 2. GET still reads one record, so only the path changes to /colors/2.',
    ],
  },
  status: {
    question: 'Did the request fail before or after the lookup?',
    intro:
      'An ID here must be a positive whole number. The server checks that rule first. Only then can it look for a record. Predict whether the request gets as far as the stored colors.',
    label: 'Color ID',
    presets: ['abc', '9', '2'],
    challenge: [
      'A user entered 9 and received 404. What would you check first?',
      ['The ID exists in the collection', 'The spelling of GET', 'The JSON indentation'],
      0,
      '9 passed validation. Check whether the requested ID exists before changing the request format.',
    ],
  },
  json: {
    question: 'How do you get a single name out of a list?',
    intro:
      'The server sends a JSON document. After parsing it, the app follows field names through objects and zero-based positions through arrays. The record with ID 1 is at position 0. Try an index that does not exist.',
    label: 'Array index',
    presets: ['0', '1', '2'],
    challenge: [
      'The API returns 200 but colors[2] is missing. What failed?',
      ['The network', 'The HTTP request', 'The app selected a position outside the array'],
      2,
      'The list arrived intact. Check its length before reading a field from one of its items.',
    ],
  },
  pagination: {
    question: 'Why can the last page contain fewer items?',
    intro:
      'The server filters the numbers 1 through 10, keeps the matches in order and returns one window at a time. Page numbers start at 1. The offset counts matches to skip, not raw rows.',
    label: 'Page number',
    presets: ['2', '3', '4'],
    challenge: [
      'There are five matches. With three per page, how many arrive on page 2?',
      ['Three', 'Two', 'Five'],
      1,
      'Skip the first three matches. Only the last two fit in the remaining window. A total count describes the whole filtered list.',
    ],
  },
  methods: {
    question: 'What if the server saved a color but the reply was lost?',
    intro:
      'Run the same request several times. GET reads the collection. A plain POST creates a record each time. This simulated API also supports a retry key. For the same key and body it returns the saved response instead of adding another record.',
    label: 'Requests per trial (1–5)',
    presets: ['1', '2', '3'],
    challenge: [
      'A POST timed out. Can you assume the record was never added?',
      ['Yes', 'No'],
      1,
      'The write could have succeeded before the response was lost. Check the outcome or reuse a supported retry key for the same operation.',
    ],
  },
};

export function exchange(id: string, raw: string, size = 2, even = true, mode = 1, field = 'name') {
  const input = raw.trim(),
    n = Number(input),
    valid = /^[1-9]\d*$/.test(input) && Number.isSafeInteger(n);
  const encoded = encodeURIComponent(input.replace(/[\uD800-\uDFFF]/gu, '�'));
  const path = '/colors/' + encoded;
  const color = palette.find((c) => c.id === n);
  const base = {
    method: 'GET',
    path,
    body: '',
    header: '',
    status: '200 OK',
    error: '',
    records: palette,
    value: '',
    offset: 0,
    items: [] as number[],
    matches: [] as number[],
    response: {} as unknown,
    check: '',
    work: '',
    display: '',
  };
  if (id === 'json') {
    const item = /^(0|[1-9]\d*)$/.test(input) ? palette[n] : undefined;
    const value = item ? String(field === 'name' ? item.name : item.id) : 'Missing';
    return {
      ...base,
      path: '/colors',
      response: { colors: palette },
      value,
      check: 'GET asks for the entire collection. The array index stays in the app.',
      work: 'The server returns both objects. The app parses the JSON and finds the colors array.',
      display: item
        ? 'Read position ' + n + ', then the ' + field + ' field. The selected value is ' + value + '.'
        : 'The server still returned 200. There is no such position. Check the index before reading a field.',
    };
  }
  if (id === 'pagination') {
    const matches = numbers.filter((x) => (even ? x % 2 === 0 : x % 2 === 1));
    const offset = (n - 1) * size,
      items = matches.slice(offset, offset + size);
    return {
      ...base,
      error: !valid || n > 1000 ? 'Choose a whole page number from 1 to 1000.' : '',
      path: '/numbers?even=' + even + '&page=' + encoded + '&size=' + size,
      matches,
      offset,
      items,
      response: { total: matches.length, items },
      value: items.length + ' of ' + matches.length + ' matches',
      check:
        'Read the query parameters. Keep ' +
        (even ? 'even' : 'odd') +
        ' numbers and return up to ' +
        size +
        ' per page.',
      work: 'Skip (' + n + ' − 1) × ' + size + ' = ' + offset + ' matches. Read up to ' + size + ' more.',
      display: items.length
        ? 'Page ' +
          n +
          ' contains ' +
          items.join(', ') +
          '. The total stays at ' +
          matches.length +
          ' across pages.'
        : 'The page is empty. All matches fall before this window, so the server returns an empty list with 200 OK.',
    };
  }
  if (id === 'methods') {
    const count = valid && n <= 5 ? n : 0,
      added = mode === 0 ? 0 : mode === 2 ? Math.min(1, count) : count;
    const records = [...palette, ...Array.from({ length: added }, (_, i) => ({ id: i + 3, name: 'red' }))];
    return {
      ...base,
      error: !count ? 'Choose a request count from 1 through 5.' : '',
      method: mode ? 'POST' : 'GET',
      path: '/colors',
      records,
      body: mode ? '{"name":"red"}' : '',
      header: mode === 2 ? 'Idempotency-Key: color-7' : '',
      status: mode ? '201 Created' : '200 OK',
      response: mode ? records[records.length - 1] : { colors: records },
      value: records.length + ' records',
      check: mode
        ? 'Each request carries the same JSON body.' +
          (mode === 2 ? ' All attempts share one retry key.' : ' No retry key is supplied.')
        : 'GET asks for the current list and carries no request body.',
      work:
        mode === 0
          ? 'Reading leaves both records in place.'
          : mode === 1
            ? 'Every POST adds a new row with a distinct ID, even when the name matches.'
            : 'The server stores the first result with the key. A retry replays that result with the same ID.',
      display:
        'This trial started with 2 records and added ' +
        added +
        '. ' +
        (mode === 1 && count > 1
          ? 'The extra rows have different IDs but identical names.'
          : 'Compare the final count with the other methods.'),
    };
  }
  const found = valid && color;
  return {
    ...base,
    status: !valid ? '400 Bad Request' : found ? '200 OK' : '404 Not Found',
    response: found || { error: valid ? 'Unknown color' : 'Use a positive integer' },
    value: found ? found.name : 'No swatch',
    check: valid
      ? 'The path contains a valid ID. Continue to the lookup.'
      : 'Validation stops here. Use a whole number above zero with no leading zeros.',
    work: !valid
      ? 'No records were searched.'
      : found
        ? 'The server matches ID ' + n + ' and serializes the record as JSON.'
        : 'The ID is valid but neither stored record matches it.',
    display: found
      ? 'The app reads the name field and paints a ' + found.name + ' swatch.'
      : valid
        ? 'Show a missing color message. Choose an existing ID, such as 2.'
        : 'Ask the user to correct the ID before retrying.',
  };
}
