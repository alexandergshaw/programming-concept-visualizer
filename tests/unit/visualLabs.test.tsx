import { fireEvent, render, screen } from '@testing-library/react';
import Lab from '@/components/pageComponents/Lab';
import { apiNavItems, scienceNavItems } from '@/components/pageComponents/navItems';

let mockParams = new URLSearchParams();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => mockParams,
}));

for (const topic of ['apis','data-science'] as const) {
  const entries = topic==='apis'?apiNavItems:scienceNavItems;
  it.each(entries)('updates $label for both cases and clears stale results on edit', ({value}) => {
    mockParams = new URLSearchParams({ concept: String(value), embed:'1' });
    render(<Lab topic={topic}/>);
    const graphic = screen.getByRole('figure');
    const run = screen.getByRole('button', { name:'Run Example' });
    expect(graphic).toHaveTextContent('Input');
    fireEvent.click(run);
    expect(graphic).toHaveTextContent('Result');
    const first = graphic.innerHTML;
    fireEvent.click(screen.getByRole('button', { name:'Try Second Case' }));
    expect(graphic).toHaveTextContent('Input');
    fireEvent.click(run);
    expect(graphic.innerHTML).not.toBe(first);
    fireEvent.change(screen.getByRole('textbox'), { target:{value:''} });
    fireEvent.click(run);
    expect(graphic).toHaveTextContent('Result');
    fireEvent.click(screen.getByRole('button', { name:'Reset' }));
    expect(graphic).toHaveTextContent('Input');
  });
}
