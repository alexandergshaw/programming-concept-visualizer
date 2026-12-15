import { topicNodes } from '@/components/landing/topics';
import LandingPage from '@/src/app/page';
import { render, screen, fireEvent } from '@testing-library/react';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const FIND = { timeout: 3000 } as const;

describe('LandingPage behavior', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders one logo per topic with no secondary illustration', () => {
    render(<LandingPage />);
    for (const node of topicNodes) {
      const card = screen.getByText(node.label).closest('[role="button"]')!;
      expect(card.querySelectorAll('svg')).toHaveLength(1);
      if (['php', 'java', 'python', 'react', 'typescript', 'linux'].includes(node.id)) {
        expect(card.querySelector('svg')).toHaveAttribute('data-icon', node.id);
      }
    }
  });

  it('renders the topic cards after loading', async () => {
    render(<LandingPage />);
    expect(await screen.findByText('Python', {}, FIND)).toBeInTheDocument();
    ['JavaScript', 'React', 'SQL', 'Databases', 'Programming Basics', 'Cybersecurity'].forEach((name) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });
  });

  it('navigates to a language page when a language card is clicked', async () => {
    render(<LandingPage />);
    fireEvent.click(await screen.findByText('JavaScript', {}, FIND));
    expect(mockPush).toHaveBeenCalledWith('/languages/javascript');
  });

  it('navigates to the SQL page (added recently)', async () => {
    render(<LandingPage />);
    fireEvent.click(await screen.findByText('SQL', {}, FIND));
    expect(mockPush).toHaveBeenCalledWith('/languages/sql');
  });

  it('navigates to a skill page when a skill card is clicked', async () => {
    render(<LandingPage />);
    fireEvent.click(await screen.findByText('Databases', {}, FIND));
    expect(mockPush).toHaveBeenCalledWith('/skills/databases');
  });

  it('filters topic tiles as you type in the search box', async () => {
    render(<LandingPage />);
    await screen.findByText('Python', {}, FIND);
    fireEvent.change(screen.getByLabelText('Search topics and concepts'), {
      target: { value: 'python' },
    });
    expect(screen.getByRole('button', { name: 'Python Programming Language' })).toBeInTheDocument();
    expect(screen.queryByText('Cybersecurity')).not.toBeInTheDocument();
  });

  it('finds concepts inside topics and navigates straight to them', async () => {
    render(<LandingPage />);
    await screen.findByText('Python', {}, FIND);
    fireEvent.change(screen.getByLabelText('Search topics and concepts'), {
      target: { value: 'recursion' },
    });
    // A "Concepts" result row points into the owning topic.
    const pythonHit = await screen.findByText('in Python', {}, FIND);
    fireEvent.click(pythonHit);
    expect(mockPush).toHaveBeenCalledWith('/languages/python?concept=recursion');
  });

  it('narrows the board to one category when a filter chip is clicked', async () => {
    render(<LandingPage />);
    await screen.findByText('Python', {}, FIND);
    // [0] is the filter chip; a later match would be the section heading.
    fireEvent.click(screen.getAllByText('Languages')[0]);
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.queryByText('SQL')).not.toBeInTheDocument();
  });
  it('starts with one clear Python lesson and two distinct follow-ups', () => {
    render(<LandingPage />);

    const goals = [
      'Trace Python code',
      'Follow a web request',
      'Query and summarize data',
      'Test and ship a change',
    ];
    expect(screen.getAllByRole('radio')).toHaveLength(goals.length);
    for (const goal of goals) {
      expect(screen.getByRole('radio', { name: new RegExp(goal, 'i') })).toHaveAttribute('type', 'radio');
    }
    expect(screen.getByRole('radio', { name: /Trace Python code/i })).toBeChecked();
    const start = screen.getByRole('link', { name: 'Start: Track a variable' });
    expect(start).toHaveAttribute('href', '/languages/python?concept=variables');
    expect(screen.getAllByRole('link', { name: /^Start:/ })).toEqual([start]);
    const links = screen.getByRole('region', { name: 'Learning paths' }).querySelectorAll('a[href]');
    expect(Array.from(links, link => link.getAttribute('href'))).toEqual([
      '/languages/python?concept=variables',
      '/languages/python?concept=ifelse',
      '/languages/python?concept=forloops',
    ]);
  });

  it('switches to a focused web-request path, then preserves the release lesson aliases', () => {
    render(<LandingPage />);

    const web = screen.getByRole('radio', { name: /Follow a web request/i });
    fireEvent.click(web);
    expect(web).toBeChecked();
    expect(screen.queryByRole('link', { name: 'Start: Track a variable' })).not.toBeInTheDocument();
    const start = screen.getByRole('link', { name: 'Start: Follow a URL to a page' });
    expect(screen.getAllByRole('link', { name: /^Start:/ })).toEqual([start]);
    expect(start).toHaveAttribute('href', '/languages/html?concept=request');
    const goalHrefs = () => Array.from(
      screen.getByRole('region', { name: 'Learning paths' }).querySelectorAll('a[href]'),
      link => link.getAttribute('href'),
    );
    expect(goalHrefs()).toEqual([
      '/languages/html?concept=request',
      '/skills/apis?concept=status',
      '/languages/html?concept=fetch',
    ]);

    fireEvent.click(screen.getByRole('radio', { name: /Query and summarize data/i }));
    expect(screen.getByRole('link', { name: 'Start: Identify a primary key' })).toHaveAttribute(
      'href', '/skills/databases?concept=primary-keys',
    );
    expect(goalHrefs()).toEqual([
      '/skills/databases?concept=primary-keys',
      '/languages/sql?concept=inner-join',
      '/skills/data-science?concept=summary',
    ]);

    fireEvent.click(screen.getByRole('radio', { name: /Test and ship a change/i }));
    expect(screen.getByRole('link', { name: 'Start: Check expected behavior' })).toHaveAttribute(
      'href', '/skills/software-testing?concept=user-acceptance-testing',
    );
    expect(goalHrefs()).toEqual([
      '/skills/software-testing?concept=user-acceptance-testing',
      '/skills/github?concept=git',
      '/skills/deploying-a-website?concept=publish',
    ]);
  });

  it('restores the selected goal after clearing search and returning to all topics', () => {
    render(<LandingPage />);

    const web = () => screen.getByRole('radio', { name: /Follow a web request/i });
    fireEvent.click(web());
    fireEvent.change(screen.getByLabelText('Search topics and concepts'), {
      target: { value: 'recursion' },
    });
    expect(screen.queryByRole('region', { name: 'Learning paths' })).not.toBeInTheDocument();
    expect(screen.getByText('in Python')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(web()).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Languages' }));
    expect(screen.queryByRole('region', { name: 'Learning paths' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All topics' }));
    expect(web()).toBeChecked();
    expect(screen.getByRole('link', { name: /^Start:/ })).toHaveAttribute('href', '/languages/html?concept=request');
  });

  it('reconciles a restored goal radio with the visible lesson panel on pageshow', async () => {
    render(<LandingPage />);

    const python = screen.getByRole('radio', { name: /Trace Python code/i }) as HTMLInputElement;
    const web = screen.getByRole('radio', { name: /Follow a web request/i }) as HTMLInputElement;
    const initialStart = screen.getByRole('link', { name: 'Start: Track a variable' });
    expect(python).toBeChecked();
    expect(initialStart).toHaveAttribute('href', '/languages/python?concept=variables');

    // Model the browser restoring the form control without a React click or change event.
    web.checked = true;
    expect(web).toBeChecked();
    expect(python).not.toBeChecked();
    expect(initialStart).toBeInTheDocument();
    fireEvent(window, new Event('pageshow'));

    const restoredStart = await screen.findByRole('link', { name: 'Start: Follow a URL to a page' }, FIND);
    expect(restoredStart).toHaveAttribute('href', '/languages/html?concept=request');
    expect(screen.getAllByRole('link', { name: /^Start:/ })).toEqual([restoredStart]);
    expect(web).toBeChecked();
    expect(python).not.toBeChecked();
  });

});
