import { render, screen, fireEvent, within } from '@testing-library/react';
import HtmlPage from '@/components/pageComponents/HtmlPage';
import { webNavItems } from '@/components/pageComponents/navItems';
import { searchConcepts } from '@/components/landing/conceptIndex';
import { onWhite } from '@/components/pageComponents/WebDevelopment/Design';

let mockParams = new URLSearchParams();
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockParams,
}));

function open(concept: string) {
  mockParams = new URLSearchParams({concept, embed:'1'});
  return render(<HtmlPage />);
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', {name}));
}
const result = () => screen.getByRole('status');

describe('Web Development lessons', () => {
  it.each(webNavItems.flatMap(group => group.children.map(item => ({...item}))))(
    'finds and displays $value without the site chrome in embed mode', ({label, value}) => {
      expect(searchConcepts(label).some(hit => hit.url === '/languages/html?concept=' + value)).toBe(true);
      open(value);
      expect(screen.getByRole('heading', {name:label})).toBeInTheDocument();
      expect(screen.queryByRole('complementary')).toBeNull();
      expect(screen.getByRole('region', {name:'Interactive example'})).toBeInTheDocument();
      expect(result()).not.toBeEmptyDOMElement();
    }
  );

  it('distinguishes a missing stylesheet from a missing page', () => {
    open('request');
    click('Missing CSS'); click('Send Request'); click('Read Response'); click('Load CSS');
    expect(result()).toHaveTextContent('CSS request returned 404');
    click('Paint Page');
    expect(result()).toHaveTextContent('default styles');
    click('Missing page'); click('Send Request'); click('Read Response');
    expect(result()).toHaveTextContent('could not find /hike');
  });
  it('resolves relative, root and case-sensitive file paths', () => {
    open('paths');
    click('../images/peak.svg'); expect(result()).toHaveTextContent('200');
    click('/images/peak.svg'); expect(result()).toHaveTextContent('404');
    click('/'); expect(result()).toHaveTextContent('200');
    click('../Images/peak.svg'); expect(result()).toHaveTextContent('capitalization');
  });
  it('distinguishes border box width from the footprint', () => {
    open('box-model');
    expect(result()).toHaveTextContent('184px');
    click('border-box'); expect(result()).toHaveTextContent('reserve 168px');
    fireEvent.change(screen.getByRole('slider', {name:'Margin'}),{target:{value:'0'}});
    expect(result()).toHaveTextContent('reserve 144px');
  });
  it('lets source order settle a tie, but keeps the ID ahead', () => {
    open('cascade');
    click('+ Second class'); expect(result()).toHaveTextContent('32px');
    click('Lead first'); expect(result()).toHaveTextContent('26px');
    click('+ ID'); click('Intro first'); expect(result()).toHaveTextContent('36px');
  });
  it('evaluates contrast before rounding', () => {
    expect(onWhite(0)).toBeCloseTo(21);
    expect(onWhite(118)).toBeGreaterThan(4.5);
    expect(onWhite(119)).toBeLessThan(4.5);
    expect(onWhite(255)).toBeCloseTo(1);
  });
  it('changes the disclosed state and resets it', () => {
    open('keyboard');
    click('Details'); expect(screen.getByText(/trail follows/)).toBeVisible();
    click('↺ Reset'); expect(screen.getByText(/trail follows/)).not.toBeVisible();
  });
  it('inserts plain text and removes a single item', () => {
    open('dom');
    fireEvent.change(screen.getByLabelText('Item text'),{target:{value:'<em>Peak</em>'}});
    click('Add Item'); expect(screen.getByText('<em>Peak</em>')).toBeVisible();
    click('Remove Lake at position 1');
    expect(within(screen.getByRole('article')).getAllByRole('button',{name:/^Remove/})).toHaveLength(1);
  });
  it('offers an accessible correction and checks it again', () => {
    open('forms'); click('Check Address');
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid','true');
    click('Valid Example'); click('Check Address');
    expect(result()).toHaveTextContent('syntax passed');
  });
  it('shows different paths for HTTP, parse and connection failures', () => {
    open('fetch');
    click('404'); click('Fetch'); click('Receive'); click('Check Status');
    expect(result()).toHaveTextContent('response.ok');
    click('Broken JSON'); click('Fetch'); click('Receive'); click('Check Status'); click('Read Body');
    expect(result()).toHaveTextContent('Parsing');
    click('Offline'); click('Fetch'); click('Receive');
    expect(result()).toHaveTextContent('no HTTP status');
  });
  it('checks entry files and styles independently', () => {
    open('publish');
    click('home.html'); click('Simulate Publish'); expect(result()).toHaveTextContent('index.html');
    click('index.html'); click('/style.css'); click('Simulate Publish'); expect(result()).toHaveTextContent('leading slash');
    click('style.css'); click('Simulate Publish'); expect(result()).toHaveTextContent('Both files loaded');
  });
});

it('treats typed markup as text and updates the selected preview region', () => {
  open('document');
  click('h1');
  fireEvent.change(screen.getByRole('textbox'), {target:{value:'<em>New</em>'}});
  expect(screen.getByText('<em>New</em>')).toBeVisible();
  expect(screen.getByText('Field notes')).toBeVisible();
  expect(document.querySelector('article em')).toBeNull();
});

it('does not merge the branch with a broken link', () => {
  open('git');
  click('Map.pdf'); click('Create Branch'); click('Commit Edit');
  click('Push and Open PR'); click('Review Change');
  expect(result()).toHaveTextContent('Changes requested');
  click('map.pdf'); click('Create Branch'); click('Commit Edit');
  click('Push and Open PR'); click('Review Change');
  expect(result()).toHaveTextContent('Approved and merged');
});

it('requires a specific review note before applying a change', () => {
  open('review');
  click('The design feels off. Can you make it easier to use?');
  expect(screen.getByRole('button',{name:'Apply Fix'})).toBeDisabled();
  fireEvent.click(screen.getByText(/In the narrow preview/));
  click('Apply Fix'); click('Retest');
  expect(result()).toHaveTextContent('Retest passed');
});
