import { useCallback, useState } from 'react';
import type { QuizQuestion } from '../../domain/types/language';
import {
  evaluateQuizAnswer,
  resolveQuestionSubmission,
} from '../../domain/engine/quizEvaluation';

export interface QuizSessionOptions {
  questions: QuizQuestion[];
  onEmptySubmit: () => void;
  onIncorrectAnswer?: (question: QuizQuestion) => void;
  onFinish: (score: number, total: number) => void;
}

export interface QuizSessionController {
  qIndex: number;
  currentQuestion: QuizQuestion | undefined;
  selectedOption: string;
  blankInput: string;
  selectedTiles: number[];
  checked: boolean;
  isCorrect: boolean;
  score: number;
  missedCount: number;
  finished: boolean;
  setSelectedOption: (option: string) => void;
  setBlankInput: (value: string) => void;
  appendTile: (tileIndex: number) => void;
  removeTileAt: (position: number) => void;
  clearTiles: () => void;
  checkAnswer: () => void;
  nextQuestion: () => void;
  reset: () => void;
}

export function useQuizSession({
  questions,
  onEmptySubmit,
  onIncorrectAnswer,
  onFinish,
}: QuizSessionOptions): QuizSessionController {
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [blankInput, setBlankInput] = useState('');
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[qIndex];

  const resetQuestionInputs = useCallback(() => {
    setSelectedOption('');
    setBlankInput('');
    setSelectedTiles([]);
    setChecked(false);
    setIsCorrect(false);
  }, []);

  const reset = useCallback(() => {
    setQIndex(0);
    resetQuestionInputs();
    setScore(0);
    setMissedCount(0);
    setFinished(false);
  }, [resetQuestionInputs]);

  const appendTile = useCallback((tileIndex: number) => {
    setSelectedTiles((prev) => [...prev, tileIndex]);
  }, []);

  const removeTileAt = useCallback((position: number) => {
    setSelectedTiles((prev) => prev.filter((_, idx) => idx !== position));
  }, []);

  const clearTiles = useCallback(() => {
    setSelectedTiles([]);
  }, []);

  const checkAnswer = useCallback(() => {
    if (!currentQuestion || checked) return;

    const submission = resolveQuestionSubmission(currentQuestion, {
      selectedOption,
      blankInput,
      selectedTiles,
    });

    if (!submission.trim()) {
      onEmptySubmit();
      return;
    }

    const passed = evaluateQuizAnswer(currentQuestion, submission);
    setChecked(true);
    setIsCorrect(passed);

    if (passed) {
      setScore((prev) => prev + 1);
    } else {
      setMissedCount((prev) => prev + 1);
      onIncorrectAnswer?.(currentQuestion);
    }
  }, [
    blankInput,
    checked,
    currentQuestion,
    onEmptySubmit,
    onIncorrectAnswer,
    selectedOption,
    selectedTiles,
  ]);

  const nextQuestion = useCallback(() => {
    if (qIndex + 1 >= questions.length) {
      setFinished(true);
      onFinish(score, questions.length);
      return;
    }
    setQIndex((prev) => prev + 1);
    resetQuestionInputs();
  }, [onFinish, qIndex, questions.length, resetQuestionInputs, score]);

  return {
    qIndex,
    currentQuestion,
    selectedOption,
    blankInput,
    selectedTiles,
    checked,
    isCorrect,
    score,
    missedCount,
    finished,
    setSelectedOption,
    setBlankInput,
    appendTile,
    removeTileAt,
    clearTiles,
    checkAnswer,
    nextQuestion,
    reset,
  };
}
