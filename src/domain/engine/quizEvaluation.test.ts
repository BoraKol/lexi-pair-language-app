import test from 'node:test';
import assert from 'node:assert/strict';
import type { QuizQuestion } from '../types/language';
import {
  evaluateQuizAnswer,
  normalizeQuizAnswer,
  resolveQuestionSubmission,
} from './quizEvaluation';

test('normalizeQuizAnswer handles whitespace, apostrophes, and Turkish casing', () => {
  assert.equal(normalizeQuizAnswer('  İSTANBUL’da   kahve  '), "istanbul'da kahve");
});

test('evaluateQuizAnswer matches canonical and acceptable answers case-insensitively', () => {
  const question: QuizQuestion = {
    id: 'q1',
    type: 'fill-blank',
    prompt: { tr: 'Boşluğu doldur', en: 'Fill blank' },
    correctAnswer: 'einen',
    acceptableAnswers: ['den'],
    explanation: { tr: 'Akkusativ', en: 'Accusative' },
  };

  assert.equal(evaluateQuizAnswer(question, '  EINEN '), true);
  assert.equal(evaluateQuizAnswer(question, 'den'), true);
  assert.equal(evaluateQuizAnswer(question, 'der'), false);
  assert.equal(evaluateQuizAnswer(question, '   '), false);
});

test('resolveQuestionSubmission extracts answer for all question strategies', () => {
  const mc: QuizQuestion = {
    id: 'mc',
    type: 'multiple-choice',
    prompt: { tr: 'Soru', en: 'Prompt' },
    options: ['A', 'B'],
    correctAnswer: 'A',
    explanation: { tr: 'Açıklama', en: 'Note' },
  };
  const sb: QuizQuestion = {
    id: 'sb',
    type: 'sentence-builder',
    prompt: { tr: 'Soru', en: 'Prompt' },
    tiles: ['Kaffee', 'Ich', 'möchte'],
    correctAnswer: 'Ich möchte Kaffee',
    explanation: { tr: 'Açıklama', en: 'Note' },
  };

  assert.equal(
    resolveQuestionSubmission(mc, { selectedOption: 'A', blankInput: '', selectedTiles: [] }),
    'A'
  );
  assert.equal(
    resolveQuestionSubmission(sb, {
      selectedOption: '',
      blankInput: '',
      selectedTiles: [1, 2, 0],
    }),
    'Ich möchte Kaffee'
  );
});
