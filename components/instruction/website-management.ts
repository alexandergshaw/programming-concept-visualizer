import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  introduction: {
    principle:
      'A draft holds edits in the authoring system. Publishing makes an approved revision available to visitors.',
    worked:
      'A live page says Monday. The editor saves Tuesday as a draft, so visitors still see Monday until publication.',
    cue: 'Track the editor’s revision and the public headline separately. Look for the action that updates the visitor’s copy.',
  },
  'website-basics': {
    principle:
      'HTML supplies structure and content. CSS controls presentation such as spacing and color. A browser can render HTML using default styles.',
    worked:
      'An article heading remains readable while a stylesheet loads. Once it arrives, the font and spacing change while the words remain.',
    cue: 'Compare the text before and after styling. Separate changes to content from changes in presentation.',
  },
  'cms-components': {
    principle:
      'A content management system combines stored content with a template. An entry supplies the words while the template controls their arrangement.',
    worked:
      'Changing an article title edits that article. Moving the title below the image in a shared layout changes every article using it.',
    cue: 'Track the headline separately from the placement of elements. Identify the layer responsible for each change.',
  },
  'cms-intro': {
    principle:
      'A shared template acts as a common layout for several pages. Rendering each page applies that layout to its own content.',
    worked:
      'Two pages have different names and the same header template. Increasing the header spacing once updates both pages.',
    cue: 'Compare the layouts of both previews. Count which pages adopt the change while keeping their own text.',
  },
};
export default notes;
