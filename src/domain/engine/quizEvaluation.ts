import type { QuizQuestion } from '../types/language';

/**
 * Normalizes a learner's quiz answer across Latin, Turkish, German, and Cyrillic inputs.
 */
export function normalizeQuizAnswer(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[’']/g, "'")
    .replace(/İ/g, 'i')
    .toLowerCase()
    .replace(/\u0307/g, '');
}

/**
 * Evaluates a learner's answer against the question's canonical and acceptable answers.
 */
export function evaluateQuizAnswer(question: QuizQuestion, userAnswer: string): boolean {
  const normalizedUser = normalizeQuizAnswer(userAnswer);
  if (!normalizedUser) return false;

  const accepted = [question.correctAnswer, ...(question.acceptableAnswers ?? [])].map(
    normalizeQuizAnswer
  );
  return accepted.includes(normalizedUser);
}

/**
 * Extracts the submitted answer string from the current interactive quiz state.
 */
export function resolveQuestionSubmission(
  question: QuizQuestion,
  state: {
    selectedOption: string;
    blankInput: string;
    selectedTiles: number[];
  }
): string {
  switch (question.type) {
    case 'multiple-choice':
      return state.selectedOption;
    case 'fill-blank':
      return state.blankInput;
    case 'sentence-builder':
      if (!question.tiles) return '';
      return state.selectedTiles.map((idx) => question.tiles?.[idx] ?? '').join(' ');
  }
}
