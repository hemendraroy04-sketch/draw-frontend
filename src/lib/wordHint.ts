/** Must stay in sync with draw/src/utils/wordHint.ts */
export function buildWordHintDisplay(
  word: string,
  revealedLetterIndices: number[]
): string {
  const revealSet = new Set(revealedLetterIndices);
  let letterIndex = 0;
  const parts: string[] = [];

  for (const char of word) {
    if (char === " ") {
      parts.push("/");
      continue;
    }

    parts.push(revealSet.has(letterIndex) ? char.toUpperCase() : "_");
    letterIndex += 1;
  }

  return parts.join(" ");
}
