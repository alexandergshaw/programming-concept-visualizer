import { render, fireEvent, screen, within } from '@testing-library/react';
import { conceptIndex } from '@/components/landing/conceptIndex';
import type { LessonNotes } from '@/components/instruction/Reading';
import PhpPage from '@/components/pageComponents/PhpPage';
import { phpNavItems } from '@/components/pageComponents/navItems';
import { linuxNavItems } from '@/components/pageComponents/Linux/lessons';
import { SqlLab } from '@/components/visuals/DataLab';
import Sidebar from '@/components/common/Sidebar';
import LinuxPage from '@/components/pageComponents/Linux/LinuxPage';
import JavaPage from '@/components/pageComponents/Java/JavaPage';
import HtmlPage from '@/components/pageComponents/HtmlPage';
import Lab from '@/components/pageComponents/Lab';
import apis from '@/components/instruction/apis';
import cybersecurity from '@/components/instruction/cybersecurity';
import datascience from '@/components/instruction/data-science';
import databases from '@/components/instruction/databases';
import java from '@/components/instruction/java';
import javascript from '@/components/instruction/javascript';
import linux from '@/components/instruction/linux';
import php from '@/components/instruction/php';
import programmingbasics from '@/components/instruction/programming-basics';
import projectmanagement from '@/components/instruction/project-management';
import python from '@/components/instruction/python';
import react from '@/components/instruction/react';
import softwaretesting from '@/components/instruction/software-testing';
import sql from '@/components/instruction/sql';
import typescript from '@/components/instruction/typescript';
import webdevelopment from '@/components/instruction/web-development';
import websitemanagement from '@/components/instruction/website-management';
const all: Record<string, LessonNotes> = {
  apis: apis,
  cybersecurity: cybersecurity,
  'data-science': datascience,
  databases: databases,
  java: java,
  javascript: javascript,
  linux: linux,
  php: php,
  'programming-basics': programmingbasics,
  'project-management': projectmanagement,
  python: python,
  react: react,
  'software-testing': softwaretesting,
  sql: sql,
  typescript: typescript,
  'web-development': webdevelopment,
  'website-management': websitemanagement,
};
let mockParams = new URLSearchParams();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => mockParams,
}));

it('keeps a distinct rule, worked case and evidence cue for every indexed lesson', () => {
  const cases = new Set<string>();
  for (const entry of conceptIndex) {
    const note = all[entry.topicId][entry.value.toLowerCase()];
    expect({ url: entry.url, note }).toMatchObject({
      note: { principle: expect.any(String), worked: expect.any(String), cue: expect.any(String) },
    });
    for (const text of Object.values(note)) {
      expect(text.length).toBeGreaterThan(25);
      expect(text.split('`').length % 2).toBe(1);
    }
    expect(cases.has(note.worked)).toBe(false);
    cases.add(note.worked);
  }
  expect(cases.size).toBe(conceptIndex.length);
});

it('keeps section labels free of course prefixes and count badges', () => {
  const { container } = render(<Sidebar title="Linux" items={linuxNavItems} />);
  const headings = [...container.querySelectorAll('.js-nav-parent')];
  expect(headings).toHaveLength(linuxNavItems.length);
  headings.forEach((button, i) => {
    expect(button.textContent).toBe(linuxNavItems[i].label + '›');
    expect(button.textContent).not.toMatch(/Linux I|Week \d/);
  });
});

function verifyOrder(root: HTMLElement, activity: string) {
  const sequence = ['[data-rule]', '[data-worked]', '[data-cue]', activity].map((q) =>
    root.querySelector(q)!,
  );
  sequence.forEach((element, i) => {
    expect(element).toBeVisible();
    if (i)
      expect(
        sequence[i - 1].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
  });
}

it.each(phpNavItems.flatMap((group) => group.children!))(
  'teaches PHP $value before the example and explains practice answers',
  ({ value }) => {
    mockParams = new URLSearchParams({ concept: value, embed: '1' });
    const { container } = render(<PhpPage />);
    verifyOrder(container, 'figure');
    expect(screen.queryByRole('complementary')).toBeNull();
    const practice = container.querySelector('#try-it-yourself')!.parentElement!.parentElement!;
    const options = within(practice).getAllByRole('button');
    const feedback = within(practice).getByRole('status');
    expect(feedback).toBeEmptyDOMElement();
    for (const option of options) {
      fireEvent.click(option);
      expect(feedback.textContent!.length).toBeGreaterThan(40);
    }
  },
);
it('shows the input tables and SQL before asking for a prediction', () => {
  render(<SqlLab id="inner-join" title="Join" />);
  const prompt = screen.getByText('Which teams appear in the result?');
  for (const item of [...screen.getAllByRole('table'), screen.getByText(/SELECT name, pts/)]) {
    expect(item.compareDocumentPosition(prompt) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  }
  expect(screen.getAllByRole('table')).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Apply Join' }));
  expect(screen.getAllByRole('table')).toHaveLength(3);
});
it.each([
  ['permissions', <LinuxPage key="permissions" />, 'figure'],
  ['rates', <JavaPage key="rates" />, 'figure'],
  ['cascade', <HtmlPage key="cascade" />, 'section[aria-label="Interactive example"]'],
  ['status', <Lab topic="apis" key="status" />, 'figure'],
  ['summary', <Lab topic="data-science" key="summary" />, 'form'],
] as const)('teaches %s before the first embedded activity', (concept, page, activity) => {
  mockParams = new URLSearchParams({ concept, embed: '1' });
  const { container } = render(page);
  verifyOrder(container, activity);
});
