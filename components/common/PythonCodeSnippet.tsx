import React, { useCallback, useEffect, useRef, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import Tooltip from '@mui/material/Tooltip';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import PythonConsoleStatic from './PythonConsoleStatic';
import { AnimationStep } from './PythonConsoleAnimation';
import { getThemePreference } from './settings';

interface PyodideInterface {
    runPython: (code: string) => string;
}

declare global {
    interface Window {
        loadPyodide: (config: { indexURL: string }) => Promise<PyodideInterface>;
    }
}

const pyodideURL = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/';
let pythonScript: Promise<void> | undefined;

function createPythonInterpreter() {
    if (!window.loadPyodide) {
        pythonScript ??= new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = `${pyodideURL}pyodide.js`;
            script.onload = () => resolve();
            script.onerror = () => {
                script.remove();
                reject(new Error('Could not load Pyodide'));
            };
            document.head.appendChild(script);
        }).catch((error: unknown) => {
            pythonScript = undefined;
            throw error;
        });
    }
    return Promise.resolve(pythonScript).then(() => window.loadPyodide({ indexURL: pyodideURL }));
}

interface PythonCodeRunnerProps {
    lines?: { code: string; comment?: string; audio?: string; style?: React.CSSProperties }[];
    code?: string;
    enableRun?: boolean;
    editable?: boolean;
    allowCopy?: boolean;
    defaultCode?: string;
    style?: { [lineNumber: number]: React.CSSProperties };
    showTerminal?: boolean;
}

const PythonCodeSnippet: React.FC<PythonCodeRunnerProps> = ({
    lines,
    code,
    enableRun = false,
    editable = false,
    allowCopy = true,
    defaultCode,
    style,
    showTerminal,
}) => {
    const [open, setOpen] = useState(false);
    const [output, setOutput] = useState<string>('No output yet.');
    const [terminalSteps, setTerminalSteps] = useState<AnimationStep[]>([]);

    // Convert code string to lines format if needed
    const processedLines = React.useMemo(() => {
        if (lines) {
            return lines;
        } else if (code) {
            return code.split('\n').map((line, index) => ({
                code: line,
                comment: undefined,
                style: style?.[index]
            }));
        }
        return [];
    }, [lines, code, style]);

    const [editableCode, setEditableCode] = useState<string>(
        defaultCode || processedLines.map(line => line.code).join('\n')
    );
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [warmingUp, setWarmingUp] = useState(false);
    const interpreter = useRef<Promise<PyodideInterface> | null>(null);
    const mounted = useRef(false);

    const getInterpreter = useCallback(() => {
        interpreter.current ??= createPythonInterpreter().catch((error: unknown) => {
            interpreter.current = null;
            throw error;
        });
        return interpreter.current;
    }, []);

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    useEffect(() => {
        // Keep unused interpreters out of Calligraphy's first paint and strokes.
        if (!enableRun || getThemePreference() === 'calligraphy') return;
        let active = true;
        setWarmingUp(true);
        void getInterpreter().catch(() => {
            if (active) setOutput('Failed to load Python interpreter. Use Run to try again.');
        }).finally(() => {
            if (active) setWarmingUp(false);
        });
        return () => { active = false; };
    }, [enableRun, getInterpreter]);

    const handleCopy = () => {
        const codeToCopy = isEditing ? editableCode : processedLines.map(line => line.code).join('\n');
        navigator.clipboard.writeText(codeToCopy);
        setOpen(true);
    };

    const handleClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpen(false);
    };

    const runPythonCode = async () => {
        setIsLoading(true);
        setOutput('Running Python code...');
        setTerminalSteps([]);
        const codeToExecute = isEditing ? editableCode : processedLines.map(line => line.code).join('\n');

        try {
            const pyodide = await getInterpreter().catch(() => null);
            if (!mounted.current) return;
            if (!pyodide) {
                setOutput('Failed to load Python interpreter. Use Run to try again.');
                return;
            }

            // Capture print output
            pyodide.runPython(`
import sys
from io import StringIO
import contextlib

output_buffer = StringIO()

@contextlib.contextmanager
def capture_output():
    old_stdout = sys.stdout
    sys.stdout = output_buffer
    try:
        yield output_buffer
    finally:
        sys.stdout = old_stdout
`);

            // Run the user's code with output capture
            pyodide.runPython(`
with capture_output() as output:
    try:
${codeToExecute.split('\n').map(line => `        ${line}`).join('\n')}
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
`);

            // Get the captured output
            const result = pyodide.runPython('output_buffer.getvalue()');

            if (result.trim()) {
                setOutput(result);
            } else {
                setOutput('Code executed successfully (no output).');
            }

            // For terminal animation: split output into steps
            const lines = result.split('\n').filter(Boolean);
            const steps: AnimationStep[] = lines.map((line, idx) => ({
                key: `step-${idx}`,
                output: <span>{line}</span>,
            }));
            setTerminalSteps(steps);
        } catch (error) {
            setOutput(`Python Error: ${error}`);
            setTerminalSteps([]);
        } finally {
            if (mounted.current) setIsLoading(false);
        }
    };

    return (
        <div>
            <div style={{ backgroundColor: 'var(--paper-sunken)', borderRadius: '8px', padding: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {enableRun && warmingUp && <CircularProgress size={16} />}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {editable && (
                            <Tooltip title={isEditing ? "Enter View Mode" : "Enter Edit Mode"}>
                                <IconButton onClick={() => setIsEditing(!isEditing)} size="small">
                                    {isEditing ? <VisibilityIcon fontSize="small" /> : <EditIcon fontSize="small" />}
                                </IconButton>
                            </Tooltip>
                        )}
                        {allowCopy && (
                            <Tooltip title="Copy code">
                                <IconButton onClick={handleCopy} size="small">
                                    <ContentCopyIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                        {enableRun && (
                            <Tooltip title={warmingUp ? 'Python interpreter loading...' : 'Run Python Code'}>
                                <span>
                                    <IconButton
                                        aria-label="Run Python Code"
                                        onClick={runPythonCode}
                                        size="small"
                                        disabled={warmingUp || isLoading}
                                    >
                                        {isLoading ? <CircularProgress size={16} /> : <PlayArrowIcon fontSize="small" />}
                                    </IconButton>
                                </span>
                            </Tooltip>
                        )}
                    </div>
                </div>

                {editable && isEditing ? (
                    <TextField
                        multiline
                        rows={Math.max(processedLines.length + 2, editableCode.split('\n').length + 2)}
                        value={editableCode}
                        onChange={(e) => setEditableCode(e.target.value)}
                        fullWidth
                        variant="outlined"
                        sx={{ marginBottom: '16px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}
                    />
                ) : (
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'monospace', color: 'var(--ink)' }}>
                        {processedLines.map((line, index) => (
                            <div key={index} style={{ ...line.style }}>
                                <span style={{ fontFamily: 'monospace' }}>
                                    {line.code}
                                </span>
                                {line.comment && (
                                    <span style={{ color: 'var(--ink-soft)' }}>{`  # ${line.comment}`}</span>
                                )}
                            </div>
                        ))}
                    </pre>
                )}
            </div>
            {/* Output box: hide if terminal is shown and has steps */}
            {enableRun && (!showTerminal) && (
                <Box
                    sx={{
                        padding: '8px',
                        backgroundColor: 'var(--paper-sunken)',
                        color: 'var(--ink)',
                        borderRadius: '4px',
                        minHeight: '50px',
                        whiteSpace: 'pre-wrap',
                        marginTop: '16px',
                        fontFamily: 'monospace',
                    }}
                >
                    <div style={{ fontWeight: 'bold', marginBottom: '4px', color: 'var(--ink-soft)' }}>Output</div>
                    {output}
                </Box>
            )}

            {/* Static Terminal Output */}
            {showTerminal && enableRun && (
                <div style={{ marginTop: 24 }}>
                    <PythonConsoleStatic
                        steps={terminalSteps}
                    />
                </div>
            )}

            <Snackbar
                open={open}
                autoHideDuration={3000}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleClose} severity="success" sx={{ width: '100%' }}>
                    Python code copied to clipboard!
                </Alert>
            </Snackbar>
        </div>
    );
};

export default PythonCodeSnippet;
