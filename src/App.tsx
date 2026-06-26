import { useState, useEffect } from 'react';
import { Layers, Settings, Play, AlertCircle, RefreshCw, VolumeX, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PromptArchitect } from './components/PromptArchitect';
import { TestSuite } from './components/TestSuite';
import { EvaluationDashboard } from './components/EvaluationDashboard';
import { SettingsModal } from './components/SettingsModal';
import { TestCase, PromptVersion } from './types';
import { DEFAULT_TEST_CASES, DEFAULT_BASE_PROMPT, DEFAULT_SYSTEM_INSTRUCTION } from './constants';
import { audioSynth } from './utils/audio';
import { ConfirmationDialog } from './components/ConfirmationDialog';
import { AlertDialog } from './components/AlertDialog';

export default function App() {
  // --------------------------------------------------------------------------
  // STATE MANAGEMENT
  // --------------------------------------------------------------------------
   const [testCases, setTestCases] = useState<TestCase[]>(() => {
    try {
      const saved = localStorage.getItem('promptlab_test_cases');
      return saved ? JSON.parse(saved) : DEFAULT_TEST_CASES;
    } catch (e) {
      console.warn("Failed to load test cases from localStorage:", e);
      return DEFAULT_TEST_CASES;
    }
  });

  const [systemInstruction, setSystemInstruction] = useState(() => {
    try {
      return localStorage.getItem('promptlab_system_instruction') || DEFAULT_SYSTEM_INSTRUCTION;
    } catch (e) {
      return DEFAULT_SYSTEM_INSTRUCTION;
    }
  });

  const [basePrompt, setBasePrompt] = useState(() => {
    try {
      return localStorage.getItem('promptlab_base_prompt') || DEFAULT_BASE_PROMPT;
    } catch (e) {
      return DEFAULT_BASE_PROMPT;
    }
  });

  const [optimizedPrompt, setOptimizedPrompt] = useState(() => {
    try {
      return localStorage.getItem('promptlab_optimized_prompt') || '';
    } catch (e) {
      return '';
    }
  });

  const [promptHistory, setPromptHistory] = useState<PromptVersion[]>(() => {
    try {
      const saved = localStorage.getItem('promptlab_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.warn("Failed to load prompt history from localStorage:", e);
      return [];
    }
  });

  const [themeColor, setThemeColor] = useState(() => {
    try {
      return localStorage.getItem('promptlab_theme_color') || 'lavender-mist';
    } catch (e) {
      return 'lavender-mist';
    }
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem('promptlab_sound_enabled') !== 'false';
    } catch (e) {
      return true;
    }
  });

  const [catalystApiKey, setCatalystApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('catalyst_api_key') || '';
    } catch (e) {
      return '';
    }
  });

  const [hasDefaultServerKey, setHasDefaultServerKey] = useState<boolean>(false);
  const isSandboxMode = !catalystApiKey && !hasDefaultServerKey;

  const [activeTab, setActiveTab] = useState<'architect' | 'suite' | 'metrics'>('architect');
  const [activeTestCaseId, setActiveTestCaseId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [checkpointToRestore, setCheckpointToRestore] = useState<string | null>(null);

  // Set initial selected case
  useEffect(() => {
    if (testCases.length > 0 && !activeTestCaseId) {
      setActiveTestCaseId(testCases[0].id);
    }
  }, [testCases, activeTestCaseId]);

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('promptlab_test_cases', JSON.stringify(testCases));
    } catch (e) {
      console.warn("Storage write blocked or failed:", e);
    }
  }, [testCases]);

  useEffect(() => {
    try {
      localStorage.setItem('promptlab_system_instruction', systemInstruction);
    } catch (e) {}
  }, [systemInstruction]);

  useEffect(() => {
    try {
      localStorage.setItem('promptlab_base_prompt', basePrompt);
    } catch (e) {}
  }, [basePrompt]);

  useEffect(() => {
    try {
      localStorage.setItem('promptlab_optimized_prompt', optimizedPrompt);
    } catch (e) {}
  }, [optimizedPrompt]);

  useEffect(() => {
    try {
      localStorage.setItem('promptlab_history', JSON.stringify(promptHistory));
    } catch (e) {}
  }, [promptHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('promptlab_theme_color', themeColor);
    } catch (e) {}
    // Apply theme className mapping
    document.body.className = '';
    if (themeColor !== 'amber-gold') {
      document.body.classList.add(`theme-${themeColor}`);
    }
  }, [themeColor]);

  useEffect(() => {
    try {
      localStorage.setItem('promptlab_sound_enabled', String(soundEnabled));
    } catch (e) {}
    audioSynth.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    try {
      if (catalystApiKey) {
        localStorage.setItem('catalyst_api_key', catalystApiKey);
      } else {
        localStorage.removeItem('catalyst_api_key');
      }
    } catch (e) {}
  }, [catalystApiKey]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'catalyst_api_key') {
        setCatalystApiKey(e.newValue || '');
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/config');
        if (response.ok) {
          const data = await response.json();
          setHasDefaultServerKey(!!data.hasDefaultKey);
        }
      } catch (err) {
        console.warn('Failed to retrieve server-side default API key status:', err);
      }
    };
    fetchConfig();
  }, []);

  // --------------------------------------------------------------------------
  // HANDLERS: CORE ACTIONS
  // --------------------------------------------------------------------------
  const handleOptimize = async () => {
    audioSynth.playClick();
    if (!basePrompt.trim()) return;

    setIsOptimizing(true);
    setServerError(null);

    try {
      let optimizedText = "";

      if (isSandboxMode) {
        // Run Mock Sandbox Simulator simulation with a realistic delay
        await new Promise((resolve) => setTimeout(resolve, 1400));
        
        optimizedText = `<system_instructions>
  ${systemInstruction || "You are a professional assistant designed to complete tasks with high precision."}
</system_instructions>

<role_definition>
  You are an elite expert configured to process incoming tasks under rigid guardrails and XML constraints. Your responses must be exceptionally structured, clear, and contextually rich.
</role_definition>

<behavioral_guidelines>
  - Isolate distinct operations with corresponding sub-tags.
  - Rely purely on explicit facts. Avoid assumptions, qualifiers, or conversational preambles.
  - Return outputs structured cleanly using Markdown tables or itemized trees.
</behavioral_guidelines>

<execution_protocol>
  1. Parse the input criteria and map specific constraints.
  2. Synthesize a step-by-step reasoning tree.
  3. Formulate the raw deliverable, adhering strictly to constraints.
</execution_protocol>

<context>
  ${basePrompt}
</context>

<output_formatting_rules>
  Provide raw facts. Do not wrap responses in conversational noise or self-explanations.
</output_formatting_rules>`;
      } else {
        // Live API call
        const response = await fetch('/api/optimize', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(catalystApiKey ? { 'X-API-Key': catalystApiKey } : {})
          },
          body: JSON.stringify({ systemInstruction, basePrompt })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Server error of Prompt optimization');
        }

        const data = await response.json();
        optimizedText = data.optimizedPrompt;
      }

      setOptimizedPrompt(optimizedText);
      audioSynth.playSuccess();

      // Automatically append dynamic version checkpoint
      const now = new Date();
      const currentLabel = `V${promptHistory.length + 1}`;
      const newVersion: PromptVersion = {
        id: `v_${Date.now()}`,
        tag: currentLabel,
        timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: isSandboxMode ? 'Sandbox' : 'Live-API',
        systemInstruction,
        basePrompt,
        optimizedPrompt: optimizedText
      };
      setPromptHistory((prev) => [newVersion, ...prev]);

    } catch (err: any) {
      console.error(err);
      setServerError(err.message || 'Prompt optimization pipeline connection aborted.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleRunSuite = async () => {
    audioSynth.playClick();

    if (testCases.length === 0) return;
    if (!basePrompt || !optimizedPrompt) {
      setAlertMessage("Please ensure both a Base Prompt and an AI-Optimized Prompt are loaded before evaluating.");
      return;
    }

    setIsEvaluating(true);
    setServerError(null);

    // Swap to Metrics tab
    setActiveTab('metrics');

    // Run evaluations recursively
    const updatedCases = testCases.map((tc) => ({
      ...tc,
      status: 'running' as const,
    }));
    setTestCases(updatedCases);

    let progressCases = [...updatedCases];

    for (let i = 0; i < progressCases.length; i++) {
      const tc = progressCases[i];
      try {
        let runData;

        if (isSandboxMode) {
          // Mock sandbox simulator: simulate call delay
          await new Promise((resolve) => setTimeout(resolve, 1100));

          const baseResponse = `Processed user request for Case #${i + 1}:
Query: "${tc.input}"

Result context:
According to standard rules, we processed the input data.
The criteria specified is: "${tc.expected || "General alignment"}".

We have prepared the simple output response. Please review it details-by-details.`;

          const optimizedResponse = `### PromptLab Evaluation Report: Case #${i + 1}
[SYSTEM: INSTRUCTIONS ENFORCED]

#### 1. Input Analysis
- **Key Directive**: Process user demand: \`${tc.input}\`
- **Validation Frame**: \`${tc.expected || "No explicit expected boundaries"}\`

#### 2. Model Context & Synthesis
- XML tags isolated variables successfully.
- Executed strict professional tone formatting. For further reference, we prioritized explicit instruction parameters.

#### 3. Structured Resolution
- **Relevance**: 100% matched to specifications.
- **Clarity**: Rendered inside clear sections with minimized conversational noise.
- **Delivery**: Fully structured markdown document with granular explanations.`;

          // Generate randomized scores with optimized consistently scoring higher than base
          const baseRelevance = parseFloat((3.0 + Math.random() * 1.0).toFixed(1));
          const baseClarity = parseFloat((3.2 + Math.random() * 0.8).toFixed(1));
          const baseConciseness = parseFloat((2.8 + Math.random() * 1.0).toFixed(1));

          const optRelevance = parseFloat((4.5 + Math.random() * 0.5).toFixed(1));
          const optClarity = parseFloat((4.6 + Math.random() * 0.4).toFixed(1));
          const optConciseness = parseFloat((4.4 + Math.random() * 0.6).toFixed(1));

          runData = {
            baseResponse,
            optimizedResponse,
            scores: {
              base: {
                relevance: baseRelevance,
                clarity: baseClarity,
                conciseness: baseConciseness,
              },
              optimized: {
                relevance: optRelevance,
                clarity: optClarity,
                conciseness: optConciseness,
              }
            }
          };
        } else {
          // Live API call
          const response = await fetch('/api/evaluate', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              ...(catalystApiKey ? { 'X-API-Key': catalystApiKey } : {})
            },
            body: JSON.stringify({
              systemInstruction,
              basePrompt,
              optimizedPrompt,
              input: tc.input,
              expected: tc.expected,
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Evaluation server call failed');
          }

          runData = await response.json();
        }

        progressCases = progressCases.map((curr) => {
          if (curr.id === tc.id) {
            return {
              ...curr,
              status: 'completed' as const,
              results: {
                baseResponse: runData.baseResponse,
                optimizedResponse: runData.optimizedResponse,
                scores: runData.scores,
              }
            };
          }
          return curr;
        });

        setTestCases(progressCases);

      } catch (err: any) {
        console.error(err);
        setServerError(`Evaluation error on Case #${i + 1}: ${err.message}`);
        progressCases = progressCases.map((curr) => {
          if (curr.id === tc.id) {
            return {
              ...curr,
              status: 'failed' as const,
            };
          }
          return curr;
        });
        setTestCases(progressCases);
      }
    }

    setIsEvaluating(false);
    audioSynth.playSuccess();

    // Auto-save evaluate checkpoint
    const now = new Date();
    const currentLabel = `V${promptHistory.length + 1}`;
    const newVersion: PromptVersion = {
      id: `v_${Date.now()}`,
      tag: currentLabel,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: isSandboxMode ? 'Sandbox' : 'Live-API',
      systemInstruction,
      basePrompt,
      optimizedPrompt
    };
    setPromptHistory((prev) => [newVersion, ...prev]);
  };

  // --------------------------------------------------------------------------
  // HANDLERS: BENCHMARK MANAGEMENTS
  // --------------------------------------------------------------------------
  const handleAddTestCase = (input: string, expected: string) => {
    audioSynth.playAdd();
    const newCase: TestCase = {
      id: `tc_${Date.now()}`,
      input,
      expected,
      status: 'idle',
      results: null,
    };
    setTestCases((prev) => [...prev, newCase]);
    setActiveTestCaseId(newCase.id);
  };

  const handleDeleteTestCase = (id: string) => {
    audioSynth.playDelete();
    setTestCases((prev) => {
      const filtered = prev.filter((tc) => tc.id !== id);
      if (activeTestCaseId === id) {
        setActiveTestCaseId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const handleLoadDefaults = () => {
    setTestCases(DEFAULT_TEST_CASES);
    if (DEFAULT_TEST_CASES.length > 0) {
      setActiveTestCaseId(DEFAULT_TEST_CASES[0].id);
    }
  };

  // --------------------------------------------------------------------------
  // HANDLERS: VERSION CONTROLS
  // --------------------------------------------------------------------------
  const handleSaveCheckpoint = () => {
    audioSynth.playClick();
    const now = new Date();
    const currentLabel = `V${promptHistory.length + 1}`;
    const newVersion: PromptVersion = {
      id: `v_${Date.now()}`,
      tag: currentLabel,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: 'Manual',
      systemInstruction,
      basePrompt,
      optimizedPrompt
    };
    setPromptHistory((prev) => [newVersion, ...prev]);
    audioSynth.playSuccess();
  };

  const handleRestoreCheckpoint = (id: string) => {
    const version = promptHistory.find((v) => v.id === id);
    if (!version) return;
    setCheckpointToRestore(id);
  };

  // Wipe storage handler
  const handleClearData = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.warn("Failed to clear localStorage:", e);
    }
    setTestCases(DEFAULT_TEST_CASES);
    setSystemInstruction(DEFAULT_SYSTEM_INSTRUCTION);
    setBasePrompt(DEFAULT_BASE_PROMPT);
    setOptimizedPrompt('');
    setThemeColor('lavender-mist');
    setSoundEnabled(true);
    setCatalystApiKey('');
    setPromptHistory([]);
    setActiveTestCaseId(DEFAULT_TEST_CASES[0]?.id || null);
    setIsSettingsOpen(false);
    audioSynth.playSuccess();
    setServerError(null);
  };

  // --------------------------------------------------------------------------
  // COMPONENT RENDERING
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen text-stone-100 font-sans tracking-wide pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col gap-6">
        
        {/* Top Server Error Notification */}
        {serverError && (
          <div className="flex items-center gap-3 bg-red-950/40 border-2 border-red-900 text-rose-300 text-xs py-3 px-4 rounded shadow-lg animate-pulse">
            <AlertCircle className="text-red-500 shrink-0" size={16} />
            <div className="flex-1">
              <span className="font-bold">Execution Failed:</span> {serverError}
            </div>
            <button 
              onClick={() => setServerError(null)}
              className="text-[10px] hover:underline bg-stone-900 border border-stone-800 px-2 py-0.5 rounded ml-2 cursor-pointer"
            >
              Acknowledge
            </button>
          </div>
        )}

        {/* Brand Masthead Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-stone-900/95 border border-stone-800 border-t-5 border-t-stone-200 rounded shadow-md gap-4">
          <div className="flex items-center gap-3">
            <Layers className="text-rose-600 size-7 shrink-0" />
            <div>
              <h1 className="font-serif text-2xl font-extrabold tracking-normal uppercase">
                PROMPT<span className="text-rose-600">LAB</span>
              </h1>
              <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-0.5">
                Refinement & Systematic Multi-Rule Evaluations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            {!isSandboxMode ? (
              <div 
                className="text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/5 text-emerald-400 py-1 px-2.5 rounded tracking-widest uppercase flex items-center gap-1.5 shadow-sm cursor-help"
                title={catalystApiKey ? "Synchronized custom live API key is configured" : "Using system default live API key"}
              >
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                AI: Live API Active {catalystApiKey ? "(Custom)" : "(Default)"}
              </div>
            ) : (
              <div 
                className="text-[10px] font-bold border border-amber-500/30 bg-amber-500/5 text-amber-400 py-1 px-2.5 rounded tracking-widest uppercase flex items-center gap-1.5 shadow-sm cursor-help"
                title="Google AI Studio key is missing. System runs in mock evaluation sandbox."
              >
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                AI: Local Sandbox
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={handleRunSuite}
                disabled={isEvaluating || testCases.length === 0}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-xs font-bold font-sans uppercase tracking-wider border border-rose-600 transition-all rounded cursor-pointer shadow-[2px_2px_0] shadow-stone-100 hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                <Play size={10} fill="currentColor" />
                Run Suite
              </button>

              <button
                onClick={() => {
                  audioSynth.playClick();
                  setIsSettingsOpen(true);
                }}
                className="p-1.5 bg-stone-900 border border-stone-800 hover:border-stone-500 hover:text-rose-500 transition-all rounded shadow cursor-pointer text-stone-400"
                title="Lab Settings"
              >
                <Settings size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* Index tab bookmarks layout */}
        <nav className="flex justify-start gap-1.5 border-b-2 border-stone-850 pb-0 shadow-sm pl-1">
          <button
            onClick={() => {
              audioSynth.playClick();
              setActiveTab('architect');
            }}
            className={`px-4 py-2 font-sans text-xs font-bold uppercase tracking-widest border transition-all cursor-pointer select-none rounded-t ${
              activeTab === 'architect'
                ? 'border-stone-800 border-b-stone-950 font-extrabold bg-stone-900 text-stone-100 border-t-3 border-t-rose-600 -mb-[2px] z-10'
                : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            Prompt Architect
          </button>
          <button
            onClick={() => {
              audioSynth.playClick();
              setActiveTab('suite');
            }}
            className={`px-4 py-2 font-sans text-xs font-bold uppercase tracking-widest border transition-all cursor-pointer select-none rounded-t ${
              activeTab === 'suite'
                ? 'border-stone-800 border-b-stone-950 font-extrabold bg-stone-900 text-stone-100 border-t-3 border-t-rose-600 -mb-[2px] z-10'
                : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            Test Suite
          </button>
          <button
            onClick={() => {
              audioSynth.playClick();
              setActiveTab('metrics');
            }}
            className={`px-4 py-2 font-sans text-xs font-bold uppercase tracking-widest border transition-all cursor-pointer select-none rounded-t ${
              activeTab === 'metrics'
                ? 'border-stone-800 border-b-stone-950 font-extrabold bg-stone-900 text-stone-100 border-t-3 border-t-rose-600 -mb-[2px] z-10'
                : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-stone-900/40'
            }`}
          >
            Evaluations
          </button>
        </nav>

        {/* Master active viewport card layout */}
        <main className="min-h-[460px] bg-stone-900/35 border border-stone-800 border-t-4 border-t-rose-600 rounded p-6 shadow-md transition-all">
          {activeTab === 'architect' && (
            <PromptArchitect
              systemInstruction={systemInstruction}
              basePrompt={basePrompt}
              optimizedPrompt={optimizedPrompt}
              isOptimizing={isOptimizing}
              promptHistory={promptHistory}
              onSystemInstructionChange={setSystemInstruction}
              onBasePromptChange={setBasePrompt}
              onOptimizedPromptChange={setOptimizedPrompt}
              onOptimize={handleOptimize}
              onSaveCheckpoint={handleSaveCheckpoint}
              onRestoreCheckpoint={handleRestoreCheckpoint}
            />
          )}

          {activeTab === 'suite' && (
            <TestSuite
              testCases={testCases}
              activeTestCaseId={activeTestCaseId}
              onAddTestCase={handleAddTestCase}
              onDeleteTestCase={handleDeleteTestCase}
              onLoadDefaults={handleLoadDefaults}
              onSelectTestCase={setActiveTestCaseId}
            />
          )}

          {activeTab === 'metrics' && (
            <EvaluationDashboard
              testCases={testCases}
              activeTestCaseId={activeTestCaseId}
              isEvaluating={isEvaluating}
              onSelectTestCase={setActiveTestCaseId}
              onRunSuite={handleRunSuite}
            />
          )}
        </main>
      </div>

      {/* Settings Modal popups */}
      <SettingsModal
        isOpen={isSettingsOpen}
        soundEnabled={soundEnabled}
        themeColor={themeColor}
        apiKey={catalystApiKey}
        onClose={() => {
          audioSynth.playClick();
          setIsSettingsOpen(false);
        }}
        onToggleSound={setSoundEnabled}
        onChangeTheme={setThemeColor}
        onClearData={handleClearData}
        onSaveApiKey={(key) => {
          setCatalystApiKey(key);
          audioSynth.playSuccess();
        }}
      />

      <ConfirmationDialog
        isOpen={checkpointToRestore !== null}
        title="Restore Prompt Checkpoint?"
        message={`Are you sure you want to restore checkpoint ${
          promptHistory.find((v) => v.id === checkpointToRestore)?.tag || ""
        } (${
          promptHistory.find((v) => v.id === checkpointToRestore)?.type || ""
        })? Current key inputs in the active lab view will be overwritten.`}
        confirmText="Confirm Restore"
        cancelText="Cancel"
        onConfirm={() => {
          if (checkpointToRestore) {
            const version = promptHistory.find((v) => v.id === checkpointToRestore);
            if (version) {
              setSystemInstruction(version.systemInstruction);
              setBasePrompt(version.basePrompt);
              setOptimizedPrompt(version.optimizedPrompt);
              audioSynth.playSuccess();
            }
          }
          setCheckpointToRestore(null);
        }}
        onCancel={() => setCheckpointToRestore(null)}
      />

      <AlertDialog
        isOpen={alertMessage !== null}
        title="Active Benchmark Notice"
        message={alertMessage || ""}
        onClose={() => setAlertMessage(null)}
      />
    </div>
  );
}
