export interface PythonTraceStep {
  line: number;
  title: string;
  explanation: string;
  state: [label: string, value: string][];
  output: string;
}

export interface PythonTrace {
  title: string;
  description: string;
  code: string;
  steps: PythonTraceStep[];
  challenge: { question: string; answer: string };
}
