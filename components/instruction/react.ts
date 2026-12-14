import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  'react-architecture': {
    principle:
      'A parent component can own data and pass it to a child for display. The component that renders a label may get its text from above.',
    worked:
      'A page holds the string News and passes it into a heading. Changing the page’s value to Events updates the heading on the next render.',
    cue: 'Trace title from App to Header. Separate the source of the value from where the words appear.',
  },
  'component-basics': {
    principle:
      'A component is a reusable description of UI. Each place that renders it creates a distinct instance with its own inputs.',
    worked: 'Rendering a Badge for Jo and another for Al produces two labels from one function definition.',
    cue: 'Count how many instances the parent renders. Match each displayed name with the input for that instance.',
  },
  'jsx-syntax': {
    principle:
      'Plain text inside JSX is displayed literally. Curly braces let JavaScript evaluate an expression and insert its result.',
    worked: '`<b>4 * 2</b>` shows the characters 4 * 2. `<b>{4 * 2}</b>` displays 8.',
    cue: 'Look for braces around the addition before deciding whether to compute it.',
  },
  props: {
    principle:
      'Props are the values supplied to a component by its parent. A new prop value can change the output while the component definition stays the same.',
    worked:
      'A greeting with name set to Lin displays Hello Lin. Passing Sam in the same position changes just the name.',
    cue: 'Trace person into the name prop. Identify which part of the badge reads that prop.',
  },
  state: {
    principle:
      'Local state remembers a value between renders. Each component instance can have its own state, and a setter schedules an update for that instance.',
    worked:
      'Two counters begin at zero. Incrementing the second twice gives 0 and 2 because the first counter never received an update.',
    cue: 'Choose which counter will receive the action. Add one to the previous value of that counter alone.',
  },
  'event-handling': {
    principle:
      'React calls the function assigned to a matching event prop. Passing the function registers it for later activation.',
    worked:
      'A button with an onClick handler reacts to a click. With only onDoubleClick, a single click does not invoke that handler.',
    cue: 'Read the prop’s event name, then use the example button. Compare its count before and after the action.',
  },
  'hooks-basics': {
    principle:
      'An effect runs after React commits a render. Its dependencies tell React when the effect must run again.',
    worked:
      'A count changes from 2 to 3. React displays the new count and then an effect depending on count can synchronize another value to 3.',
    cue: 'Look inside the dependency array. Trace the count update before the effect that copies it.',
  },
  'use-context': {
    principle:
      'Context makes a value available to components below a provider. A consumer reads the nearest matching provider’s value.',
    worked:
      'A compact layout provider wraps a menu and its rows. Changing it to roomy updates every consuming row within that provider.',
    cue: 'Find the provider boundary and compare the spacing of the rows inside it.',
  },
  'custom-hooks': {
    principle:
      'A custom hook reuses stateful logic. Each call to a hook containing its own useState gets a separate state slot.',
    worked:
      'Two uses of a toggle start off. Calling the first setter flips the first on while the second remains off.',
    cue: 'Match each control to its own hook call. Track two Boolean values independently.',
  },
  'conditional-rendering': {
    principle:
      'A condition can select between two pieces of UI. React renders the branch produced by the expression for the current state.',
    worked:
      'For `ready ? <List /> : <Loading />`, false shows Loading. Setting ready to true replaces it with List.',
    cue: 'Evaluate signedIn first. Follow the expression immediately after ? for true and the other expression for false.',
  },
  'lists-keys': {
    principle:
      'Keys identify sibling components across renders. A stable key lets React preserve a row’s local state when the row moves.',
    worked:
      'Edit row X, then sort Y ahead of X. With stable IDs, the edit travels with X to the second position.',
    cue: 'Edit a row before changing order. Follow its ID through the move and check where the edited text appears.',
  },
  forms: {
    principle:
      'A controlled field reads its value from state and sends edits back through a change handler. Other views of that state update on the next render.',
    worked:
      'Typing Sky stores Sky in the name state. Both the input and a label reading that state now show Sky.',
    cue: 'Follow the typed value from the event into setName. Locate each place that reads name.',
  },
};
export default notes;
