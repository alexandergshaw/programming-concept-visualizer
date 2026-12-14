import { render, screen } from '@testing-library/react';
import CompleteEqualityExample from '@/components/pageComponents/JavaScript/EqualityOperator/SubComponents/CompleteEqualityExample';

jest.mock('../../components/common/InteractiveStepThrough', () => ({
  __esModule: true,
  default: ({
    inputConfigs,
    stepsTemplate,
  }: {
    inputConfigs: { name: string; options: { value: string }[] }[];
    stepsTemplate: (inputs: Record<string, string>) => { outputLine: string }[];
  }) => (
    <div>
      {inputConfigs
        .find((c) => c.name === 'testData')!
        .options.map(({ value }) => (
          <span key={value}>{stepsTemplate({ scenario: 'nullCheck', testData: value })[0].outputLine}</span>
        ))}
    </div>
  ),
}));

it('distinguishes objects, null and undefined in the equality lesson', () => {
  render(<CompleteEqualityExample />);
  for (const label of ['exists', 'null', 'undefined']) {
    expect(screen.getByText('Data: ' + label)).toBeInTheDocument();
  }
});
