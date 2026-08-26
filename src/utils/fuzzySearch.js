// Lets a search for "coffee" still find "cofee" — a typo shouldn't hide a
// real match. Levenshtein distance counts the single-character edits
// needed to turn one word into another; two words are considered a match
// once they're at least 80% similar, on top of a plain substring check.
const SIMILARITY_THRESHOLD = 0.8;

function levenshteinDistance(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const distances = Array.from({ length: rows }, (_, i) => [i, ...new Array(cols - 1).fill(0)]);
  for (let j = 1; j < cols; j++) distances[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      distances[i][j] = Math.min(
        distances[i - 1][j] + 1,
        distances[i][j - 1] + 1,
        distances[i - 1][j - 1] + cost
      );
    }
  }
  return distances[rows - 1][cols - 1];
}

function similarity(a, b) {
  const maxLength = Math.max(a.length, b.length);
  if (maxLength === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLength;
}

// Every word in the query has to match at least one word in the text,
// either as a plain substring or as a close-enough (typo-tolerant) match.
export function fuzzyMatch(query, text) {
  const queryWords = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (queryWords.length === 0) return true;

  const textWords = text.toLowerCase().split(/\s+/).filter(Boolean);

  return queryWords.every((queryWord) =>
    textWords.some(
      (textWord) =>
        textWord.includes(queryWord) || similarity(queryWord, textWord) >= SIMILARITY_THRESHOLD
    )
  );
}
