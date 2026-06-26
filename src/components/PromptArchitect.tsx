import React from 'react';
import { Sparkles, Save, RotateCcw, AlertTriangle } from 'lucide-react';
import { PromptVersion } from '../types';

interface PromptArchitectProps {
  systemInstruction: string;
  basePrompt: string;
  optimizedPrompt: string;
  isOptimizing: boolean;
  promptHistory: PromptVersion[];
  onSystemInstructionChange: (val: string) => void;
  onBasePromptChange: (val: string) => void;
  onOptimizedPromptChange: (val: string) => void;
  onOptimize: () => void;
  onSaveCheckpoint: () => void;
  onRestoreCheckpoint: (id: string) => void;
}

export const PromptArchitect: React.FC<PromptArchitectProps> = ({
  systemInstruction,
  basePrompt,
  optimizedPrompt,
  isOptimizing,
  promptHistory,
  onSystemInstructionChange,
  onBasePromptChange,
  onOptimizedPromptChange,
  onOptimize,
  onSaveCheckpoint,
  onRestoreCheckpoint,
}) => {
  return (
    <div className="flex flex-col gap-6" id="panel-architect">
      {/* Header and Action Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-double border-stone-800 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-100">
            Prompt Architect
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Construct your baseline guidelines and let the AI generate optimized target layers.
          </p>
        </div>
        <button
          onClick={onOptimize}
          disabled={isOptimizing || !basePrompt.trim()}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-900 font-bold hover:text-stone-950 font-sans text-xs uppercase tracking-wider rounded border border-rose-600 transition-all cursor-pointer shadow-[2px_2px_0px_rgba(254,244,244,0.9)] disabled:shadow-none hover:translate-y-[-1px] active:translate-y-[1px]"
          id="btn-optimize-prompt"
        >
          <Sparkles size={14} className={isOptimizing ? "animate-spin" : ""} />
          {isOptimizing ? "Optimizing Draft..." : "Optimize Prompt"}
        </button>
      </div>

      <div className="flex flex-col gap-5">
        {/* System instruction input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sys-inst" className="text-xs font-bold text-stone-400 uppercase tracking-widest">
            System Context / Roles
          </label>
          <textarea
            id="sys-inst"
            value={systemInstruction}
            onChange={(e) => onSystemInstructionChange(e.target.value)}
            placeholder="e.g. 'You are a Senior technical writer. Answer strictly in structured formats.'"
            className="w-full h-24 bg-stone-950 border border-stone-800 focus:border-rose-600 rounded p-3 text-stone-200 text-sm outline-none transition-colors"
          />
        </div>

        {/* Base vs Optimized Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Base prompt area */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="base-prompt" className="text-xs font-bold text-stone-400 uppercase tracking-widest">
              Base System Prompt
            </label>
            <textarea
              id="base-prompt"
              value={basePrompt}
              onChange={(e) => onBasePromptChange(e.target.value)}
              placeholder="Write your baseline draft prompt/task here..."
              className="w-full h-56 bg-stone-950 border border-stone-800 focus:border-rose-600 rounded p-4 font-mono text-xs leading-relaxed text-stone-200 outline-none transition-colors"
            />
          </div>

          {/* Optimized prompt area */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="opt-prompt" className="text-xs font-bold text-rose-500 uppercase tracking-widest">
              AI-Optimized Prompt
            </label>
            <textarea
              id="opt-prompt"
              value={optimizedPrompt}
              onChange={(e) => onOptimizedPromptChange(e.target.value)}
              placeholder="Optimized engineering layout with XML tags, templates and guidelines will appear here..."
              className="w-full h-56 bg-rose-950/10 border border-rose-900/40 focus:border-rose-600 rounded p-4 font-mono text-xs leading-relaxed text-stone-200 outline-none transition-colors"
            />
          </div>
        </div>

        {/* Version Checkpoints Section */}
        <div className="mt-4 bg-stone-950/40 border border-stone-800 rounded p-4">
          <div className="flex justify-between items-center border-b border-stone-850 pb-2 mb-3">
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-sm font-semibold text-stone-200">
                Version Control Checkpoints
              </h3>
              <span className="text-[10px] bg-stone-800 text-stone-400 px-1.5 py-0.5 rounded">
                Local Cache
              </span>
            </div>
            <button
              onClick={onSaveCheckpoint}
              disabled={!basePrompt.trim() && !systemInstruction.trim()}
              className="flex items-center gap-1 text-[10px] font-bold text-rose-500 hover:text-stone-100 uppercase tracking-wider transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              id="btn-save-checkpoint"
            >
              <Save size={12} />
              Save Checkpoint
            </button>
          </div>

          {promptHistory.length === 0 ? (
            <p className="text-center text-xs text-stone-500 py-4 italic">
              No version checkpoints captured yet. Write some prompts and save a backup!
            </p>
          ) : (
            <ul className="flex flex-col gap-2 max-h-32 overflow-y-auto pr-1">
              {promptHistory.map((v) => (
                <li
                  key={v.id}
                  title={`Sys: "${v.systemInstruction.substring(0, 60)}..."\nBase: "${v.basePrompt.substring(0, 60)}..."\nOpt: "${v.optimizedPrompt.substring(0, 60)}..."`}
                  className="flex items-center justify-between bg-stone-900 border border-stone-850 hover:border-stone-700 rounded px-3 py-1.5 text-xs transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-[10px] px-1 py-0.5 bg-rose-500/10 text-rose-500 border border-rose-500/30 rounded">
                      {v.tag}
                    </span>
                    <span className="text-[10px] text-stone-500">
                      {v.timestamp} • {v.type}
                    </span>
                  </div>
                  <button
                    onClick={() => onRestoreCheckpoint(v.id)}
                    className="flex items-center gap-1 text-[10px] text-rose-500 font-bold hover:underline"
                  >
                    <RotateCcw size={10} />
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
