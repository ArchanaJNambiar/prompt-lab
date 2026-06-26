import React, { useState } from 'react';
import { Plus, Trash2, RotateCcw, HelpCircle } from 'lucide-react';
import { TestCase } from '../types';
import { ConfirmationDialog } from './ConfirmationDialog';

interface TestSuiteProps {
  testCases: TestCase[];
  activeTestCaseId: string | null;
  onAddTestCase: (input: string, expected: string) => void;
  onDeleteTestCase: (id: string) => void;
  onLoadDefaults: () => void;
  onSelectTestCase: (id: string) => void;
}

export const TestSuite: React.FC<TestSuiteProps> = ({
  testCases,
  activeTestCaseId,
  onAddTestCase,
  onDeleteTestCase,
  onLoadDefaults,
  onSelectTestCase,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [expectedVal, setExpectedVal] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    onAddTestCase(inputVal.trim(), expectedVal.trim());
    setInputVal('');
    setExpectedVal('');
  };

  return (
    <div className="flex flex-col gap-6" id="panel-test-suite">
      {/* Header section */}
      <div className="flex justify-between items-center border-b-2 border-double border-stone-800 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-100">
            Registered Benchmarks
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Build your benchmark inputs and reference metrics to evaluate instructions thoroughly.
          </p>
        </div>
        <span className="text-[11px] font-bold border border-rose-600 px-2.5 py-0.5 rounded text-rose-500 font-mono tracking-wider">
          {testCases.length} {testCases.length === 1 ? "Case" : "Cases"}
        </span>
      </div>

      {/* Add testcase form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-stone-950/40 border border-stone-850 p-4 rounded">
        <div className="flex flex-col gap-1">
          <label htmlFor="test-input" className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
            Test Case Variable Inputs
          </label>
          <textarea
            id="test-input"
            rows={2}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="e.g. 'Context: Delayed shipping details... Query: Write customer support message.'"
            required
            className="w-full bg-stone-950 border border-stone-800 focus:border-rose-600 rounded p-3 text-stone-200 text-xs outline-none transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="test-expected" className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
            Expected Reference Rubric / Conditions (Optional)
          </label>
          <textarea
            id="test-expected"
            rows={2}
            value={expectedVal}
            onChange={(e) => setExpectedVal(e.target.value)}
            placeholder="e.g. 'Standard customer template apology with 15% voucher codes...'"
            className="w-full bg-stone-950 border border-stone-800 focus:border-rose-600 rounded p-3 text-stone-200 text-xs outline-none transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={!inputVal.trim()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-stone-900 border border-stone-800 disabled:border-stone-900 disabled:text-stone-600 hover:border-stone-500 hover:text-stone-100 uppercase tracking-wider text-[11px] font-bold rounded cursor-pointer transition-all"
        >
          <Plus size={14} />
          Add to suite
        </button>
      </form>

      {/* List of active testcases */}
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center border-b border-stone-850 pb-1.5">
          <h3 className="font-serif text-sm font-semibold text-stone-100">
            Registered Benchmarks
          </h3>
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-1 text-[10px] font-bold text-rose-500 hover:text-stone-100 uppercase tracking-wider bg-transparent border-0 cursor-pointer transition-colors"
          >
            <RotateCcw size={11} />
            Reset Defaults
          </button>
        </div>

        <ul className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
          {testCases.map((tc, idx) => {
            const isActive = activeTestCaseId === tc.id;
            const statusColors = {
              idle: 'border-stone-800 text-stone-500',
              running: 'border-amber-500/40 text-amber-500 bg-amber-500/5',
              completed: 'border-emerald-500/40 text-emerald-500 bg-emerald-500/5',
              failed: 'border-red-500/40 text-red-500 bg-red-500/5',
            };

            return (
              <li
                key={tc.id}
                onClick={() => onSelectTestCase(tc.id)}
                className={`relative flex flex-col gap-2 p-3.5 bg-stone-950/20 border rounded cursor-pointer transition-all select-none ${
                  isActive
                    ? 'border-rose-500 border-l-4 bg-stone-950/70'
                    : 'border-stone-850 hover:bg-stone-950/40 hover:border-stone-700'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[9px] font-bold text-stone-500">
                    CASE #{idx + 1}
                  </span>
                  <div className="flex items-center gap-3 pr-6">
                    <span className={`text-[9px] font-bold uppercase tracking-wider border rounded px-1.5 py-0.2 ${statusColors[tc.status]}`}>
                      {tc.status}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-stone-200 truncate pr-6 font-mono">
                  {tc.input}
                </p>

                {tc.expected && (
                  <p className="text-[10px] text-stone-400 italic line-clamp-1">
                    Ref: {tc.expected}
                  </p>
                )}

                {/* Absolute delete button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCaseToDelete(tc.id);
                  }}
                  className="absolute top-2.5 right-2.5 text-stone-500 hover:text-rose-500 p-1 cursor-pointer transition-colors border-0 bg-transparent rounded"
                  title="Remove case"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <ConfirmationDialog
        isOpen={showResetConfirm}
        title="Reset Custom Benchmarks?"
        message="Are you sure you want to replace your current custom test suite with standard defaults? This will erase modifications you made to existing cases."
        confirmText="Confirm Reset"
        cancelText="Cancel"
        onConfirm={() => {
          onLoadDefaults();
          setShowResetConfirm(false);
        }}
        onCancel={() => setShowResetConfirm(false)}
      />

      <ConfirmationDialog
        isOpen={caseToDelete !== null}
        title="Remove Test Case?"
        message="Are you sure you want to remove this test case from your active evaluation bench suite?"
        confirmText="Remove Case"
        cancelText="Cancel"
        onConfirm={() => {
          if (caseToDelete) {
            onDeleteTestCase(caseToDelete);
          }
          setCaseToDelete(null);
        }}
        onCancel={() => setCaseToDelete(null)}
      />
    </div>
  );
};
