import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Providers from '@/components/common/Providers';
import SettingsMenu from '@/components/common/SettingsMenu';

const hintLabel = 'Dismiss Seasonal view hint';
const motionQuery = '(prefers-reduced-motion: reduce)';
const northByMonth = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
const southByMonth = ['summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter', 'winter', 'winter', 'spring', 'spring', 'spring', 'summer'];
let mockPath = '/';
let mockQuery = new URLSearchParams();
let changeMotion: (next: boolean) => void;

jest.mock('next/navigation', () => ({
  usePathname: () => mockPath,
  useSearchParams: () => mockQuery,
}));

function navigate(path: string, search = '') {
  mockPath = path;
  mockQuery = new URLSearchParams(search);
  window.history.replaceState({}, '', path + search);
}

function AppearanceFixture() {
  return (
    <Providers initialTheme="corporate">
      <SettingsMenu />
      <p>Original learner content</p>
    </Providers>
  );
}

const gear = () => screen.getByRole('button', { name: 'Settings' });
const dismiss = () => screen.getByRole('button', { name: hintLabel });
const layer = () => document.querySelector('canvas[data-season]');

async function openSeasonal(user: ReturnType<typeof userEvent.setup>) {
  await user.click(gear());
  await user.click(await screen.findByRole('menuitem', { name: 'Seasonal view' }));
  return within(await screen.findByRole('dialog', { name: 'Seasonal view' }));
}

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  navigate('/');
  let reduced = false;
  const mediaEvents = new window.EventTarget();
  jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    media: query,
    get matches() { return query === motionQuery && reduced; },
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: mediaEvents.addEventListener.bind(mediaEvents),
    removeEventListener: mediaEvents.removeEventListener.bind(mediaEvents),
    dispatchEvent: mediaEvents.dispatchEvent.bind(mediaEvents),
  }));
  changeMotion = (next) => {
    reduced = next;
    mediaEvents.dispatchEvent(new window.Event('change'));
  };
  // jsdom has no 2D backing store. A missing context is a supported fallback.
  // Physical pixels, motion and iframe loading are covered separately in real Chrome.
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Seasonal appearance', () => {
  it('keeps the four existing color choices available from Settings', async () => {
    const user = userEvent.setup();
    render(<AppearanceFixture />);
    await user.click(gear());
    const menu = within(await screen.findByRole('menu'));
    for (const name of ['Light', 'Dark', 'Academic', 'Terminal']) {
      expect(menu.getByRole('menuitem', { name })).toBeInTheDocument();
    }
  });

  it('starts with one animated decorative layer and an actionable first-visit cue', async () => {
    render(<AppearanceFixture />);
    const month = new Date().getMonth();
    await waitFor(() => expect(layer()).toHaveAttribute('data-season', northByMonth[month]));
    expect(document.querySelectorAll('canvas[data-season]')).toHaveLength(1);
    expect(layer()).toHaveAttribute('data-motion', 'animated');
    expect(layer()).toHaveAttribute('aria-hidden', 'true');
    const cue = dismiss().closest('[data-motion]');
    expect(cue).toHaveAttribute('data-motion', 'animated');
    expect(cue).toHaveTextContent(/Seasonal view\s*Change it in Settings/);
    expect(cue?.querySelector('svg[aria-hidden="true"] path')).toHaveAttribute('d');
    expect(screen.getByText('Original learner content')).toBeVisible();
  });

  it('keeps the first-visit cue and scene still under reduced motion and honors live preference changes', async () => {
    changeMotion(true);
    const user = userEvent.setup();
    render(<AppearanceFixture />);
    await waitFor(() => expect(layer()).toHaveAttribute('data-motion', 'still'));
    expect(dismiss().closest('[data-motion]')).toHaveAttribute('data-motion', 'still');
    expect(screen.getByText('Original learner content')).toBeVisible();

    act(() => changeMotion(false));
    await waitFor(() => expect(layer()).toHaveAttribute('data-motion', 'animated'));
    expect(dismiss().closest('[data-motion]')).toHaveAttribute('data-motion', 'animated');

    act(() => changeMotion(true));
    const dialog = await openSeasonal(user);
    expect(dialog.getByRole('radio', { name: 'Animated' })).toBeChecked();
    expect(dialog.getByText(/your device requests reduced motion/i)).toBeVisible();
    expect(layer()).toHaveAttribute('data-motion', 'still');
  });

  it('dismisses the cue, returns focus to Settings, and keeps it dismissed on another route and remount', async () => {
    const user = userEvent.setup();
    const original = render(<AppearanceFixture />);
    await user.click(await screen.findByRole('button', { name: hintLabel }));
    expect(gear()).toHaveFocus();
    expect(screen.queryByRole('button', { name: hintLabel })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('pcv:seasonal:hint-dismissed')).toBe('1');

    original.unmount();
    navigate('/languages/python', '?concept=variables');
    render(<AppearanceFixture />);
    await waitFor(() => expect(layer()).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: hintLabel })).not.toBeInTheDocument();
  });

  it('acknowledges a fresh cue when Settings opens, even without choosing a preference', async () => {
    const user = userEvent.setup();
    const original = render(<AppearanceFixture />);
    const cue = await screen.findByRole('button', { name: hintLabel });
    gear().focus();
    await user.keyboard('{Enter}');
    await screen.findByRole('menu');
    expect(cue).not.toBeInTheDocument();
    expect(window.localStorage.getItem('pcv:seasonal:hint-dismissed')).toBe('1');

    original.unmount();
    render(<AppearanceFixture />);
    await waitFor(() => expect(layer()).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: hintLabel })).not.toBeInTheDocument();
  });

  it('persists hemisphere and decoration settings independently of the selected color', async () => {
    const user = userEvent.setup();
    const original = render(<AppearanceFixture />);
    await user.click(gear());
    await user.click(await screen.findByRole('menuitem', { name: 'Dark' }));
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-theme', 'dark'));
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

    const dialog = await openSeasonal(user);
    expect(dialog.getByRole('radio', { name: 'Northern Hemisphere' })).toBeChecked();
    await user.click(dialog.getByRole('radio', { name: 'Southern Hemisphere' }));
    const month = new Date().getMonth();
    await waitFor(() => expect(layer()).toHaveAttribute('data-season', southByMonth[month]));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');

    await user.click(dialog.getByRole('radio', { name: 'Still' }));
    await waitFor(() => expect(layer()).toHaveAttribute('data-motion', 'still'));
    await user.click(dialog.getByRole('radio', { name: 'Off' }));
    await waitFor(() => expect(layer()).not.toBeInTheDocument());
    expect(window.localStorage.getItem('pcv:theme')).toBe('dark');

    original.unmount();
    render(<AppearanceFixture />);
    const restored = await openSeasonal(user);
    expect(restored.getByRole('radio', { name: 'Off' })).toBeChecked();
    expect(restored.getByRole('radio', { name: 'Southern Hemisphere' })).toBeChecked();
    expect(layer()).not.toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    await user.click(restored.getByRole('radio', { name: 'Animated' }));
    await waitFor(() => expect(layer()).toHaveAttribute('data-season', southByMonth[month]));
    expect(layer()).toHaveAttribute('data-motion', 'animated');
  }, 15_000);

  it('updates embed suppression on same-path query changes without acknowledging the cue', async () => {
    navigate('/languages/java', '?concept=variables');
    const view = render(<AppearanceFixture />);
    await waitFor(() => expect(layer()).toHaveAttribute('data-motion', 'animated'));
    expect(dismiss()).toBeInTheDocument();

    navigate('/languages/java', '?concept=variables&embed=1');
    view.rerender(<AppearanceFixture />);
    await waitFor(() => expect(layer()).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: hintLabel })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('pcv:seasonal:hint-dismissed')).toBeNull();

    navigate('/languages/java', '?concept=variables');
    view.rerender(<AppearanceFixture />);
    await waitFor(() => expect(layer()).toBeInTheDocument());
    expect(dismiss()).toBeInTheDocument();
  });

  it('suppresses a framed route without consuming a first-visit cue', async () => {
    navigate('/languages/python', '?concept=variables');
    const frame = document.createElement('iframe');
    document.body.append(frame);
    const child = frame.contentWindow;
    expect(child).not.toBeNull();
    // Model the cross-context self/top identity check; the real iframe runs in Chrome.
    const self = jest.spyOn(window, 'self', 'get').mockReturnValue(child as typeof window);
    try {
      const framed = render(<AppearanceFixture />);
      expect(screen.getByText('Original learner content')).toBeVisible();
      expect(layer()).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: hintLabel })).not.toBeInTheDocument();
      expect(window.localStorage.getItem('pcv:seasonal:hint-dismissed')).toBeNull();
      framed.unmount();
    } finally {
      self.mockRestore();
      frame.remove();
    }

    render(<AppearanceFixture />);
    await waitFor(() => expect(layer()).toHaveAttribute('data-motion', 'animated'));
    expect(dismiss()).toBeInTheDocument();
  });
});
