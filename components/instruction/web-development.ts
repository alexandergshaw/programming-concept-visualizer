import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  request: {
    principle:
      'A browser requests the HTML document first. References inside it can trigger separate requests for stylesheets and images. Each response has its own status.',
    worked:
      'A page returns 200 and its stylesheet returns 404. The browser still has headings and paragraphs to display using its default styles.',
    cue: 'Trace the document request separately from each asset. Check which response supplies the words and which controls their appearance.',
  },
  document: {
    principle:
      'Browsers expose semantic elements as landmarks, headings and controls to assistive technology. Visual size alone does not create a heading.',
    worked:
      'A bold paragraph can look like a section title. Changing it to an h2 adds a heading that someone can reach through heading navigation.',
    cue: 'Compare the navigation structure each version exposes. Look for named landmarks and headings even when the layout looks similar.',
  },
  html: {
    principle:
      'The head holds document metadata. The body contains visible page content. A title names the browser tab and an h1 names the main heading on the page.',
    worked:
      'A title of Weather and an h1 of Today’s Forecast put Weather in the tab and Today’s Forecast above the page text.',
    cue: 'Locate the selected tag in the document tree. Watch only the part of the preview that tag controls.',
  },
  paths: {
    principle:
      'A relative URL starts in the current document’s directory. Each `../` moves up one level. A leading slash starts at the host root.',
    worked:
      'From `/site/pages/a.html`, `../img/b.png` resolves to `/site/img/b.png`. Using `/img/b.png` drops the site folder.',
    cue: 'Start inside pages and follow the path to the images folder. Check the folder’s capitalization after moving the site.',
  },
  'box-model': {
    principle:
      'With content-box, the declared width covers content only. Add padding and border on both sides. With border-box those layers fit inside the declared width.',
    worked:
      'A 100px content box with 6px padding and 2px border is `100 + 2 × (6 + 2) = 116px` wide. The same border-box is 100px wide.',
    cue: 'Start with 144px. Check the sizing mode before comparing the outside border with 160px. Count margins separately.',
  },
  cascade: {
    principle:
      'For the ordinary rules in this example, a more specific selector wins. Source order decides ties. An ID selector outranks a single class.',
    worked:
      'Two matching class rules set blue then red, so red wins. A matching ID rule setting green beats either class even if written earlier.',
    cue: 'List only matching rules. Compare specificity first and use the last rule only to break a tie.',
  },
  responsive: {
    principle:
      'Media queries apply when their width conditions hold. Grid aligns columns across rows. A wrapping flex layout can redistribute unused space on each row.',
    worked:
      'With three columns, five items make a full row and a second row of two. Growing flex items can fill that last row while grid keeps its column widths.',
    cue: 'With queries enabled, use one column below 500px, two from 500px and three from 800px. Count where item five lands.',
  },
  accessibility: {
    principle:
      'Contrast makes text distinguishable from its background. Alternative text conveys the purpose of an image to someone who cannot see it.',
    worked:
      'A caption at 3 to 1 falls below the normal-text target of 4.5 to 1. A decorative duplicate can have empty alt text, while an informative diagram needs its meaning described.',
    cue: 'Check the measured ratio before rounding. Separately decide what information would disappear if you removed the image.',
  },
  keyboard: {
    principle:
      'Tab follows focusable controls. A native button supports keyboard activation and can expose its expanded state. A styled span lacks those behaviors by default.',
    worked:
      'Between two inputs, a button receives the next Tab and responds to Space. Replacing it with a plain span sends focus to the next input.',
    cue: 'Follow the focus ring from the first field. Check whether Details receives focus and whether its expanded state changes.',
  },
  gestalt: {
    principle:
      'People tend to group nearby elements. Smaller gaps within a pair and larger gaps between pairs can make a relationship visible.',
    worked:
      'A label 4px from its distance and 20px from the next walk reads as a pair. Equal gaps leave the association less clear.',
    cue: 'Compare each distance with the labels immediately above and below it. Adjust only spacing before trying a type change.',
  },
  encoding: {
    principle:
      'A chart maps numbers to visual properties. Length along a shared baseline makes close values easier to compare than subtle changes in shade.',
    worked:
      'Two bars for 20 and 25 minutes differ by a quarter of the shorter bar. Two similar shades can make that difference difficult to judge.',
    cue: 'Keep the data fixed while switching encodings. Estimate which value is larger and then restore the numbers to check.',
  },
  trace: {
    principle:
      'A loop tests one item per iteration. A counter changes only when the item meets the condition. An inclusive test counts equality.',
    worked: 'With values 2, 5 and 7 and cutoff 5, `>=` counts 5 and 7. A strict comparison counts only 7.',
    cue: 'Write one tally per passing value. Pay special attention to an item exactly equal to the cutoff.',
  },
  dom: {
    principle:
      'The DOM is the browser’s tree of document nodes. Adding a child to a list changes that tree and the corresponding visible list.',
    worked:
      'A list with two child items receives a new li. The parent now has three children and the page displays a third entry.',
    cue: 'Count the children under the list before pressing Add. Match each new node with a visible item.',
  },
  forms: {
    principle:
      'A validation rule checks a field against an expected format. Useful feedback identifies the field, explains the failed rule and gives a correction.',
    worked:
      'For a missing domain, “Enter the part after @, such as example.org” gives a specific next action. “Invalid” leaves the failed rule unclear.',
    cue: 'Compare where the error appears, which field it names and what the user can do to fix the entry.',
  },
  fetch: {
    principle:
      'An HTTP exchange, JSON parsing and checking the expected fields are separate steps. Each step depends on the previous one succeeding.',
    worked:
      'A 200 response carrying `{"count":4}` parses correctly. A page expecting a list named items still cannot render that list.',
    cue: 'Check the status, then whether the body parses, then whether the required field has the expected shape.',
  },
  review: {
    principle:
      'A reproducible review note gives a starting condition, an action, the observed result and the expected result.',
    worked:
      '“At 360px, open the menu. Its last link is clipped. All links should be reachable” gives another person a concrete test.',
    cue: 'Look for enough detail to repeat the behavior and decide when a proposed fix works.',
  },
  git: {
    principle:
      'A commit records a snapshot on a branch. Sharing a branch or opening a pull request makes it reviewable. Merging incorporates the change into the target branch.',
    worked:
      'A typo is fixed on a separate branch. A reviewer can see the correction there while main still shows the typo until the merge.',
    cue: 'Follow the two branch labels independently. Locate the step that changes the snapshot referenced by main.',
  },
  publish: {
    principle:
      'A project deployment can serve a site below a path prefix. The browser resolves each asset URL from the published page’s address.',
    worked:
      'On `/notes/index.html`, `style.css` keeps the notes folder while `/style.css` requests the host root. Only one matches a stylesheet stored beside the page.',
    cue: 'Compare the resolved request with the published files, including any project folder and the exact filename case.',
  },
};
export default notes;
