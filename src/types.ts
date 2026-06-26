/**
 * Shared Type Declarations for Prompt Lab
 */

export interface TestCase {
  id: string;
  input: string;
  expected: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  results?: EvalResults | null;
}

export interface ScoreSet {
  relevance: number;
  clarity: number;
  conciseness: number;
}

export interface EvalResults {
  baseResponse: string;
  optimizedResponse: string;
  scores: {
    base: ScoreSet;
    optimized: ScoreSet;
  };
}

export interface PromptVersion {
  id: string;
  tag: string;
  timestamp: string;
  type: 'Manual' | 'Auto-Opt' | 'Auto-Eval' | 'Sandbox' | 'Live-API';
  systemInstruction: string;
  basePrompt: string;
  optimizedPrompt: string;
}

export interface OptimizationResponse {
  optimizedPrompt: string;
}

export interface EvaluationResponse {
  baseResponse: string;
  optimizedResponse: string;
  scores: {
    base: ScoreSet;
    optimized: ScoreSet;
  };
}
