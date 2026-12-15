import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Providers from '@/components/common/Providers';
import SettingsMenu from '@/components/common/SettingsMenu';
import { getThemePreference, setThemePreference } from '@/components/common/settings';
import { normalizeTheme, THEME_COOKIE, THEME_KEY } from '@/components/common/themeConfig';

const choices = [
  ['Light', 'corporate'], ['Dark', 'dark'], ['Academic', 'academic'], ['Terminal', 'terminal'],
  ['Calligraphy', 'calligraphy'], ['Parchment', 'parchment'],
] as const;
const motionQuery = '(prefers-reduced-motion: reduce)';
const sample = '  let O0 = 1 + 1;\n\tprint("O0≠1");\n';
const title = 'Trace step by step';
let mockPath = '/';
let mockSearch = new URLSearchParams();
let changeMotion: (reduced: boolean) => void;

jest.mock('next/navigation', () => ({
  usePathname: () => mockPath,
  useSearchParams: () => mockSearch,
}));

function navigate(path: string, search = '', hash = '') {
  mockPath = path;
  mockSearch = new URLSearchParams(search);
  window.history.replaceState({}, '', path + search + hash);
}

function LessonFixture() {
  return (
    <Providers>
      <SettingsMenu />
      <main>
        <h1>{title}</h1>
        <p>Read each value in order.</p>
        <pre><code>{sample}</code></pre>
        <label htmlFor="trace-value">Trace value</label>
        <input id="trace-value" />
        <button type="button">Next step</button>
      </main>
    </Providers>
  );
}

type User = ReturnType<typeof userEvent.setup>;
const root = () => document.documentElement;
const gear = () => screen.getByRole('button', { name: 'Settings' });
const season = () => document.querySelector('canvas[data-season]');
const menu = () => screen.findByRole('menu');

function option(parent: HTMLElement, name: string) {
  const scope = within(parent);
  return scope.queryByRole('menuitemradio', { name }) ?? scope.getByRole('menuitem', { name });
}

function activeChoices(parent: HTMLElement) {
  return choices.filter(([name]) => {
    const node = option(parent, name);
    return node.getAttribute('aria-checked') === 'true' ||
      node.getAttribute('aria-selected') === 'true' || node.getAttribute('aria-current') === 'true';
  }).map(([name]) => name);
}

async function openSettings(user: User) {
  await user.click(gear());
  return menu();
}

async function closeSettings(user: User) {
  await user.keyboard('{Escape}');
  await waitFor(() => expect(gear()).toHaveFocus());
}

async function selectTheme(user: User, label: string, value: string) {
  await user.click(option(await openSettings(user), label));
  await waitFor(() => expect(root()).toHaveAttribute('data-theme', value));
  await waitFor(() => expect(gear()).toHaveFocus());
}

function expectStoredTheme(value: string) {
  expect(window.localStorage.getItem(THEME_KEY)).toBe(value);
  expect(document.cookie.split('; ').filter(cookie => cookie.startsWith(`${THEME_COOKIE}=`)))
    .toEqual([`${THEME_COOKIE}=${value}`]);
}

function setRemoteTheme(value: string) {
  const oldValue = window.localStorage.getItem(THEME_KEY);
  window.localStorage.setItem(THEME_KEY, value);
  act(() => window.dispatchEvent(new StorageEvent('storage', {
    key: THEME_KEY, oldValue, newValue: value, storageArea: window.localStorage,
  })));
}

beforeEach(() => {
  setThemePreference('corporate'); // Also clears any previous in-memory fallback.
  window.localStorage.clear();
  document.cookie = `${THEME_COOKIE}=; path=/; max-age=0`;
  delete root().dataset.theme;
  delete root().dataset.writing;
  navigate('/');
  let reduced = false;
  const preferences = new window.EventTarget();
  jest.spyOn(window, 'matchMedia').mockImplementation(query => ({
    media: query,
    get matches() { return query === motionQuery && reduced; },
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: preferences.addEventListener.bind(preferences),
    removeEventListener: preferences.removeEventListener.bind(preferences),
    dispatchEvent: preferences.dispatchEvent.bind(preferences),
  }));
  changeMotion = next => {
    reduced = next;
    preferences.dispatchEvent(new window.Event('change'));
  };
  // Allow the real Seasonal fallback to mount without pretending jsdom paints pixels.
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Paper Settings appearances', () => {
  it('keeps the entrance running through scroll and removes strokes at a newly focused field', async () => {
    setThemePreference('calligraphy');
    const getBounds = HTMLElement.prototype.getBoundingClientRect;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.id !== 'trace-value') return getBounds.call(this);
      return { ...getBounds.call(this), x: 48, y: 60, left: 48, top: 60, right: 168, bottom: 96, width: 120, height: 36 };
    });

    render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-writing'));
    const overlay = document.querySelector('[data-paper-entrance]');
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
    expect(overlay?.parentElement).not.toBe(document.body);
    expect(overlay?.querySelectorAll('[data-brush-line="field"]')).toHaveLength(2);
    const outline = overlay?.querySelector('[data-brush-line="field"][data-brush-pass="0"]');
    expect(outline).toHaveAttribute('d', expect.stringMatching(/^M .* H .* A .* V .* Z$/));

    act(() => window.dispatchEvent(new Event('scroll')));
    expect(root()).toHaveAttribute('data-writing');

    const field = screen.getByRole('textbox', { name: 'Trace value' });
    act(() => field.focus());
    expect(field).toHaveFocus();
    expect(overlay?.querySelectorAll('[data-brush-line="field"]')).toHaveLength(0);
    expect(root()).toHaveAttribute('data-writing');
  });

  it('keeps the existing Academic Settings control operational', async () => {
    const user = userEvent.setup();
    render(<LessonFixture />);
    await selectTheme(user, 'Academic', 'academic');
    expectStoredTheme('academic');
    expect(screen.getByRole('heading', { name: title })).toBeVisible();
  });

  it('offers a Calligraphy choice in Settings and exposes the exact six named themes', async () => {
    const user = userEvent.setup();
    render(<LessonFixture />);
    const settings = await openSettings(user);
    const calligraphy = option(settings, 'Calligraphy');
    const settingsScope = within(settings);
    const controls = [
      ...settingsScope.queryAllByRole('menuitemradio'), ...settingsScope.queryAllByRole('menuitem'),
    ].filter(node => node.textContent?.trim() !== 'Seasonal view');
    expect(controls).toHaveLength(6);
    for (const [name] of choices) expect(option(settings, name)).toHaveAccessibleName(name);
    expect(activeChoices(settings)).toEqual(['Light']);

    // MUI owns focus navigation inside its menu. Home then repeated ArrowDown
    // reaches an option through the same keyboard path as the other theme choices.
    await user.keyboard('{Home}');
    for (let step = 0; step < controls.length && document.activeElement !== calligraphy; step++) {
      await user.keyboard('{ArrowDown}');
    }
    expect(calligraphy).toHaveFocus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(gear()).toHaveFocus());
    expect(root()).toHaveAttribute('data-theme', 'calligraphy');
    expectStoredTheme('calligraphy');
    expect(activeChoices(await openSettings(user))).toEqual(['Calligraphy']);
  });

  it('sets Parchment through Settings without a writing entrance and restores it after remount', async () => {
    const user = userEvent.setup();
    const initial = render(<LessonFixture />);
    await selectTheme(user, 'Parchment', 'parchment');
    expectStoredTheme('parchment');
    expect(root()).not.toHaveAttribute('data-writing');
    expect(screen.getByRole('main').querySelector('code')?.textContent).toBe(sample);
    expect(activeChoices(await openSettings(user))).toEqual(['Parchment']);
    await closeSettings(user);
    initial.unmount();

    navigate('/languages/python', '?concept=variables');
    render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'parchment'));
    expect(root()).not.toHaveAttribute('data-writing');
    expectStoredTheme('parchment');
  });

  it('recognizes old and new persisted values and defaults invalid values', () => {
    for (const [, value] of choices) expect(normalizeTheme(value)).toBe(value);
    for (const value of [null, undefined, '', 'Calligraphy', 'vellum']) {
      expect(normalizeTheme(value)).toBe('corporate');
    }
    window.localStorage.setItem(THEME_KEY, 'vellum');
    expect(getThemePreference()).toBe('corporate');
  });

  it('synchronizes both themes from storage events and applies a Settings change when a write fails', async () => {
    const user = userEvent.setup();
    render(<LessonFixture />);
    setRemoteTheme('calligraphy');
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'calligraphy'));
    setRemoteTheme('parchment');
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'parchment'));
    setRemoteTheme('vellum');
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'corporate'));

    const write = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is unavailable', 'SecurityError');
    });
    try {
      await selectTheme(user, 'Calligraphy', 'calligraphy');
      expect(getThemePreference()).toBe('calligraphy');
      expect(window.localStorage.getItem(THEME_KEY)).toBe('vellum');
      expect(document.cookie).toContain(`${THEME_COOKIE}=calligraphy`);
    } finally {
      write.mockRestore();
      act(() => setThemePreference('corporate'));
    }
  });

  it('keeps the saved Seasonal mode, hemisphere and acknowledgment while changing both paper themes', async () => {
    const user = userEvent.setup();
    const initial = render(<LessonFixture />);
    await user.click(option(await openSettings(user), 'Seasonal view'));
    const seasonal = within(await screen.findByRole('dialog', { name: 'Seasonal view' }));
    await user.click(seasonal.getByRole('radio', { name: 'Southern Hemisphere' }));
    await user.click(seasonal.getByRole('radio', { name: 'Still' }));
    await waitFor(() => expect(season()).toHaveAttribute('data-motion', 'still'));
    const selectedSeason = season()?.getAttribute('data-season');
    expect(selectedSeason).toBeTruthy();
    await closeSettings(user);

    for (const [label, value] of choices.slice(-2)) {
      await selectTheme(user, label, value);
      expect(season()).toHaveAttribute('data-season', selectedSeason);
      expect(season()).toHaveAttribute('data-motion', 'still');
    }
    expect(window.localStorage.getItem('pcv:seasonal:mode')).toBe('still');
    expect(window.localStorage.getItem('pcv:seasonal:hemisphere')).toBe('south');
    expect(window.localStorage.getItem('pcv:seasonal:hint-dismissed')).toBe('1');
    initial.unmount();
    render(<LessonFixture />);
    await waitFor(() => expect(season()).toHaveAttribute('data-season', selectedSeason));
    expect(season()).toHaveAttribute('data-motion', 'still');
    expect(root()).toHaveAttribute('data-theme', 'parchment');
    expect(screen.queryByRole('button', { name: 'Dismiss Seasonal view hint' })).not.toBeInTheDocument();
  });
});

describe('Calligraphy writing lifecycle', () => {
  it('stages a direct lesson, keeps real content and controls, and clears the transient marker', async () => {
    navigate('/languages/python', '?concept=variables');
    window.localStorage.setItem(THEME_KEY, 'calligraphy');
    const user = userEvent.setup();
    render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-writing'));
    expect(screen.getByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByRole('main').querySelector('code')?.textContent).toBe(sample);
    const input = screen.getByRole('textbox', { name: 'Trace value' });
    await user.type(input, '42');
    expect(input).toHaveValue('42');
    expect(input).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Next step' })).toHaveFocus();
    await waitFor(() => expect(root()).not.toHaveAttribute('data-writing'), { timeout: 1800 });
    expect(screen.getByRole('main').querySelector('code')?.textContent).toBe(sample);
  });

  it('starts a new cycle for a meaningful lesson change and ignores incidental query and hash changes', async () => {
    navigate('/languages/python', '?concept=variables');
    window.localStorage.setItem(THEME_KEY, 'calligraphy');
    const page = render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-writing'));
    await waitFor(() => expect(root()).not.toHaveAttribute('data-writing'), { timeout: 1800 });

    navigate('/languages/python', '?concept=variables&display=compact', '#example');
    page.rerender(<LessonFixture />);
    expect(root()).not.toHaveAttribute('data-writing');

    navigate('/languages/python', '?concept=forloops');
    page.rerender(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-writing'));
    page.unmount();
    expect(root()).not.toHaveAttribute('data-writing');
  });

  it('cancels the current entrance on live reduced motion and skips it for a reduced-motion direct entry', async () => {
    navigate('/languages/python', '?concept=variables');
    window.localStorage.setItem(THEME_KEY, 'calligraphy');
    const page = render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-writing'));
    act(() => changeMotion(true));
    expect(root()).not.toHaveAttribute('data-writing');
    expect(screen.getByRole('textbox', { name: 'Trace value' })).toBeEnabled();
    page.unmount();

    navigate('/languages/python', '?concept=forloops');
    render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'calligraphy'));
    expect(root()).not.toHaveAttribute('data-writing');
    expect(screen.getByRole('heading', { name: title })).toBeVisible();
  });

  it('applies the stored paper palette without either animation in a compact lesson', async () => {
    navigate('/languages/java', '?concept=variables&embed=1');
    window.localStorage.setItem(THEME_KEY, 'calligraphy');
    render(<LessonFixture />);
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'calligraphy'));
    expect(root()).not.toHaveAttribute('data-writing');
    expect(season()).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: title })).toBeVisible();
    setRemoteTheme('parchment');
    await waitFor(() => expect(root()).toHaveAttribute('data-theme', 'parchment'));
    expect(root()).not.toHaveAttribute('data-writing');
    expect(season()).not.toBeInTheDocument();
  });
});
