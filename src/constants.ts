import { TestCase } from './types';

export const DEFAULT_TEST_CASES: TestCase[] = [
  {
    id: 'tc1',
    input: 'Query: "Explain quantum computing to a 10-year-old in one sentence."',
    expected: 'A simplified explanation using a relatable metaphor (like spinning coins) in a single sentence.',
    status: 'idle',
    results: null
  },
  {
    id: 'tc2',
    input: 'Context: Customer order delayed by 4 days due to logistics issues.\nTask: Draft a short apology email offering a 15% discount.',
    expected: 'A polite, professional email of 2-3 paragraphs containing details of the delay and a refund or discount offer.',
    status: 'idle',
    results: null
  },
  {
    id: 'tc3',
    input: 'Input: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?"\nTask: Solve step-by-step.',
    expected: 'Step-by-step logic proving the ball costs $0.05 (using algebraic reasoning: x + (x + 1.00) = 1.10, so 2x = 0.10, hence x = 0.05).',
    status: 'idle',
    results: null
  },
  {
    id: 'tc4',
    input: 'Review Text: "I absolutely loved the customer service! The product arrived slightly late but the support team resolved my query in minutes. 10/10."\nTask: Classify sentiment and extract key entity details in JSON format.',
    expected: 'JSON format reflecting positive sentiment, and entities such as "customer service", "support team".',
    status: 'idle',
    results: null
  }
];

export const DEFAULT_SYSTEM_INSTRUCTION = "You are a professional, helpful assistant designed to write clean, concise, and accurate responses.";
export const DEFAULT_BASE_PROMPT = "Answer the user query as best as you can. Keep it short.";
