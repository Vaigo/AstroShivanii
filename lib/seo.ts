/** Truncates to at most maxLen chars, breaking on the last whole word and
 *  appending an ellipsis — a hard char-slice instead cuts mid-word/mid-sentence
 *  with no indication text was cut off. */
export function truncateDescription(text: string, maxLen = 160): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const safe = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return `${safe.trimEnd()}…`;
}

/** The first of these that is short enough to be shown whole in a search result, else the shortest.
 *  Give the fullest first. A Devanagari vowel sign counts as a letter here, so 68 is about 50 seen. */
export const fit = (limit: number, ...choices: string[]) =>
  choices.find((c) => c.length <= limit) ?? choices.reduce((a, b) => (b.length < a.length ? b : a));
