import test from 'node:test';
import assert from 'node:assert/strict';
import { getModelCandidates } from '../services/geminiService.js';

test('prefers a supported Gemini model and falls back from legacy names', () => {
  assert.deepEqual(getModelCandidates('gemini-1.5-flash'), [
    'gemini-1.5-flash',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
  ]);

  assert.deepEqual(getModelCandidates(''), ['gemini-2.0-flash', 'gemini-2.0-flash-lite']);
});
