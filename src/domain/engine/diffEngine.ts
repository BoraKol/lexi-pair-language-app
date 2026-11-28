export type DiffOp = 'equal' | 'delete' | 'insert';

export interface DiffSegment {
  op: DiffOp;
  text: string;
}

/**
 * Tokenizes a sentence into alternating word/punctuation tokens and whitespace
 * while preserving full Unicode letters (Turkish, German, Russian Cyrillic).
 */
export function tokenizeText(input: string): string[] {
  if (!input) return [];
  const matches = input.match(/\s+|[\p{L}\p{N}’'-]+|[^\s\p{L}\p{N}]+/gu);
  return matches ?? [];
}

/**
 * Computes a deterministic word-level diff between `original` and `corrected`
 * using Longest Common Subsequence (LCS), then coalesces adjacent same-op segments.
 */
export function computeWordDiff(original: string, corrected: string): DiffSegment[] {
  const a = tokenizeText(original.trim());
  const b = tokenizeText(corrected.trim());

  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return [{ op: 'insert', text: b.join('') }];
  if (b.length === 0) return [{ op: 'delete', text: a.join('') }];

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const raw: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      raw.push({ op: 'equal', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      raw.push({ op: 'delete', text: a[i] });
      i++;
    } else {
      raw.push({ op: 'insert', text: b[j] });
      j++;
    }
  }

  while (i < m) {
    raw.push({ op: 'delete', text: a[i] });
    i++;
  }
  while (j < n) {
    raw.push({ op: 'insert', text: b[j] });
    j++;
  }

  // Coalesce adjacent segments with the same operation
  const merged: DiffSegment[] = [];
  for (const seg of raw) {
    const prev = merged[merged.length - 1];
    if (prev && prev.op === seg.op) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }

  return merged;
}

export function hasDiffChanges(original: string, corrected: string): boolean {
  return original.trim() !== corrected.trim();
}
