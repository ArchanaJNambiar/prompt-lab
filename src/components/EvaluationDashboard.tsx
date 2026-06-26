import React from 'react';
import { Play, Clipboard, HelpCircle, BarChart3, ArrowRight } from 'lucide-react';
import { TestCase } from '../types';

interface EvaluationDashboardProps {
  testCases: TestCase[];
  activeTestCaseId: string | null;
  isEvaluating: boolean;
  onSelectTestCase: (id: string) => void;
  onRunSuite: () => void;
}

export const EvaluationDashboard: React.FC<EvaluationDashboardProps> = ({
  testCases,
  activeTestCaseId,
  isEvaluating,
  onSelectTestCase,
  onRunSuite,
}) => {
  const activeCase = testCases.find((tc) => tc.id === activeTestCaseId);
  const results = activeCase?.results;

  // Calculate Averages across ALL evaluated test cases for the SVG Benchmark Chart
  const evaluatedCases = testCases.filter((tc) => tc.status === 'completed' && tc.results);
  const evaluatedCount = evaluatedCases.length;

  let avgBaseRelevance = 0;
  let avgOptRelevance = 0;
  let avgBaseClarity = 0;
  let avgOptClarity = 0;

  if (evaluatedCount > 0) {
    const sumBaseRel = evaluatedCases.reduce((acc, c) => acc + (c.results?.scores?.base?.relevance || 0), 0);
    const sumOptRel = evaluatedCases.reduce((acc, c) => acc + (c.results?.scores?.optimized?.relevance || 0), 0);
    const sumBaseClar = evaluatedCases.reduce((acc, c) => acc + (c.results?.scores?.base?.clarity || 0), 0);
    const sumOptClar = evaluatedCases.reduce((acc, c) => acc + (c.results?.scores?.optimized?.clarity || 0), 0);

    avgBaseRelevance = sumBaseRel / evaluatedCount;
    avgOptRelevance = sumOptRel / evaluatedCount;
    avgBaseClarity = sumBaseClar / evaluatedCount;
    avgOptClarity = sumOptClar / evaluatedCount;
  }

  // Scoring mapping helper
  const getScoreDisplay = (val: number | undefined) => {
    return val !== undefined ? val.toFixed(1) : '0.0';
  };

  // SVG Chart Height scaling: score 5.0 is max height (100px)
  const chartHeight = 100;
  const yBase = 120; // Y axis baseline offset

  const getBarHeightAndY = (score: number) => {
    const height = (score / 5.0) * chartHeight;
    const y = yBase - height;
    return { height, y };
  };

  const baseRelBar = getBarHeightAndY(avgBaseRelevance || (results?.scores?.base?.relevance || 0));
  const optRelBar = getBarHeightAndY(avgOptRelevance || (results?.scores?.optimized?.relevance || 0));
  const baseClarBar = getBarHeightAndY(avgBaseClarity || (results?.scores?.base?.clarity || 0));
  const optClarBar = getBarHeightAndY(avgOptClarity || (results?.scores?.optimized?.clarity || 0));

  return (
    <div className="flex flex-col gap-6" id="panel-evaluation">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-double border-stone-800 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-100">
            Evaluation Metrics
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Compare base system configurations against AI-Engineered structures with automated scoring.
          </p>
        </div>
        <button
          onClick={onRunSuite}
          disabled={isEvaluating || testCases.length === 0}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-900 font-bold hover:text-stone-950 font-sans text-xs uppercase tracking-wider rounded border border-rose-600 transition-all cursor-pointer shadow-[2px_2px_0px_rgba(254,244,244,0.9)] disabled:shadow-none hover:translate-y-[-1px] active:translate-y-[1px]"
          id="btn-run-eval-suite"
        >
          <Play size={13} fill="currentColor" />
          {isEvaluating ? "Executing Matrix..." : "Run Eval Suite"}
        </button>
      </div>

      {/* Case inspector chooser */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-stone-950/40 border border-stone-850 p-3 rounded">
        <label htmlFor="eval-case-select" className="text-xs font-bold text-stone-400 uppercase tracking-widest whitespace-nowrap">
          Inspector Case Target:
        </label>
        <select
          id="eval-case-select"
          value={activeTestCaseId || ''}
          onChange={(e) => onSelectTestCase(e.target.value)}
          className="w-full bg-stone-950 border border-stone-800 focus:border-rose-600 text-stone-200 text-xs py-1.5 px-3 rounded outline-none"
        >
          <option value="">-- No Test Selected --</option>
          {testCases.map((tc, idx) => (
            <option key={tc.id} value={tc.id}>
              Case #{idx + 1} ({tc.status.toUpperCase()})
            </option>
          ))}
        </select>
      </div>

      {/* Side-by-Side Response Comparisons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Base response box */}
        <div className="flex flex-col gap-1.5">
          <h4 className="font-serif text-sm font-semibold text-stone-300">
            Base Response Output
          </h4>
          <div className="w-full min-h-[140px] max-h-[220px] overflow-y-auto bg-stone-950 border border-stone-850 rounded p-4 font-serif text-xs leading-relaxed text-stone-200 whitespace-pre-wrap">
            {results ? (
              results.baseResponse
            ) : (
              <span className="text-stone-500 italic flex items-center justify-center min-h-[100px]">
                Run the evaluation suite to capture baseline responses...
              </span>
            )}
          </div>
        </div>

        {/* Optimized response box */}
        <div className="flex flex-col gap-1.5">
          <h4 className="font-serif text-sm font-semibold text-stone-300">
            AI-Engineered Response Output
          </h4>
          <div className="w-full min-h-[140px] max-h-[220px] overflow-y-auto bg-stone-950 border border-stone-850 rounded p-4 font-serif text-xs leading-relaxed text-stone-200 whitespace-pre-wrap">
            {results ? (
              results.optimizedResponse
            ) : (
              <span className="text-stone-500 italic flex items-center justify-center min-h-[100px]">
                Run the evaluation suite to capture engineered outcomes...
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Scorecards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric relevance */}
        <div className="flex flex-col bg-stone-950/20 border border-stone-850 rounded p-3.5 items-center gap-2">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest border-b border-stone-900 w-full text-center pb-1">
            Relevance Accuracy
          </span>
          <div className="flex items-center justify-around w-full mt-2">
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-stone-500 uppercase font-mono">Base</span>
              <span className="font-mono text-base font-bold text-stone-500">
                {results ? getScoreDisplay(results?.scores?.base?.relevance) : '0.0'}
              </span>
            </div>
            <div className="w-[1px] h-6 bg-stone-850" />
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-rose-500 uppercase font-mono font-bold">Optimized</span>
              <span className="font-mono text-lg font-extrabold text-rose-500">
                {results ? getScoreDisplay(results?.scores?.optimized?.relevance) : '0.0'}
              </span>
            </div>
          </div>
        </div>

        {/* Metric clarity */}
        <div className="flex flex-col bg-stone-950/20 border border-stone-850 rounded p-3.5 items-center gap-2">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest border-b border-stone-900 w-full text-center pb-1">
            Structural Clarity
          </span>
          <div className="flex items-center justify-around w-full mt-2">
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-stone-500 uppercase font-mono">Base</span>
              <span className="font-mono text-base font-bold text-stone-500">
                {results ? getScoreDisplay(results?.scores?.base?.clarity) : '0.0'}
              </span>
            </div>
            <div className="w-[1px] h-6 bg-stone-850" />
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-rose-500 uppercase font-mono font-bold">Optimized</span>
              <span className="font-mono text-lg font-extrabold text-rose-500">
                {results ? getScoreDisplay(results?.scores?.optimized?.clarity) : '0.0'}
              </span>
            </div>
          </div>
        </div>

        {/* Metric conciseness */}
        <div className="flex flex-col bg-stone-950/20 border border-stone-850 rounded p-3.5 items-center gap-2">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest border-b border-stone-900 w-full text-center pb-1">
            Density Conciseness
          </span>
          <div className="flex items-center justify-around w-full mt-2">
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-stone-500 uppercase font-mono">Base</span>
              <span className="font-mono text-base font-bold text-stone-500">
                {results ? getScoreDisplay(results?.scores?.base?.conciseness) : '0.0'}
              </span>
            </div>
            <div className="w-[1px] h-6 bg-stone-850" />
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-rose-500 uppercase font-mono font-bold">Optimized</span>
              <span className="font-mono text-lg font-extrabold text-rose-500">
                {results ? getScoreDisplay(results?.scores?.optimized?.conciseness) : '0.0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural SVG Chart */}
      <div className="bg-stone-950/40 border border-stone-850 rounded p-4 mt-2">
        <div className="flex items-center justify-between border-b border-stone-850 pb-2 mb-3">
          <h3 className="font-serif text-sm font-semibold text-stone-200">
            {evaluatedCount > 0
              ? `Dynamic Benchmarks (Averages over ${evaluatedCount} completed cases)`
              : "Inspector Target Indicators (Current score display)"}
          </h3>
          <span className="text-[9px] text-stone-500 uppercase font-mono tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-stone-500 rounded-full" /> Base
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full ml-2" /> Optimized
          </span>
        </div>

        <div className="flex justify-center items-center">
          <svg width="100%" height="150" viewBox="0 0 320 150" className="max-w-md">
            {/* Grid Lines */}
            <line x1="30" y1="20" x2="300" y2="20" stroke="rgba(139, 92, 246, 0.05)" strokeWidth={1} />
            <line x1="30" y1="50" x2="300" y2="50" stroke="rgba(139, 92, 246, 0.05)" strokeWidth={1} />
            <line x1="30" y1="80" x2="300" y2="80" stroke="rgba(139, 92, 246, 0.05)" strokeWidth={1} />
            <line x1="30" y1="110" x2="300" y2="110" stroke="rgba(139, 92, 246, 0.05)" strokeWidth={1} />
            <line x1="30" y1="120" x2="300" y2="120" stroke="var(--border-stone-800, #2e2a27)" strokeWidth={1.5} />

            {/* Y axis text */}
            <text x="22" y="23" fontSize="8" textAnchor="end" fill="var(--color-stone-600, #57534e)" fontFamily="monospace">5.0</text>
            <text x="22" y="53" fontSize="8" textAnchor="end" fill="var(--color-stone-600, #57534e)" fontFamily="monospace">3.5</text>
            <text x="22" y="83" fontSize="8" textAnchor="end" fill="var(--color-stone-600, #57534e)" fontFamily="monospace">2.0</text>
            <text x="22" y="113" fontSize="8" textAnchor="end" fill="var(--color-stone-600, #57534e)" fontFamily="monospace">1.0</text>

            {/* Relevance Columns */}
            <rect
              id="chart-bar-base-rel"
              x="60"
              y={baseRelBar.y}
              width="30"
              height={baseRelBar.height}
              rx={1}
              fill="rgba(120, 113, 108, 0.3)"
              stroke="#57534e"
              strokeWidth={0.5}
              className="transition-all duration-500 ease-out"
            />
            <rect
              id="chart-bar-opt-rel"
              x="95"
              y={optRelBar.y}
              width="30"
              height={optRelBar.height}
              rx={1}
              fill="var(--accent-primary)"
              stroke="var(--accent-primary-hover)"
              strokeWidth={0.5}
              className="transition-all duration-500 ease-out"
            />

            {/* Clarity Columns */}
            <rect
              id="chart-bar-base-clar"
              x="185"
              y={baseClarBar.y}
              width="30"
              height={baseClarBar.height}
              rx={1}
              fill="rgba(120, 113, 108, 0.3)"
              stroke="#57534e"
              strokeWidth={0.5}
              className="transition-all duration-500 ease-out"
            />
            <rect
              id="chart-bar-opt-clar"
              x="220"
              y={optClarBar.y}
              width="30"
              height={optClarBar.height}
              rx={1}
              fill="var(--accent-primary)"
              stroke="var(--accent-primary-hover)"
              strokeWidth={0.5}
              className="transition-all duration-500 ease-out"
            />

            {/* Labels under Columns */}
            <text x="92" y="137" fontSize="9" textAnchor="middle" fill="#d6d3d1" fontWeight="600" fontFamily="sans-serif">Relevance</text>
            <text x="217" y="137" fontSize="9" textAnchor="middle" fill="var(--accent-primary)" fontWeight="600" fontFamily="sans-serif">Clarity</text>
          </svg>
        </div>
      </div>
    </div>
  );
};
