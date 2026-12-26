const ZERO_WIDTH_REGEX = /[\u200B\u200C\u200D\uFEFF]/g;
const LINE_SPLIT_REGEX = /\r\n|\r|\n/;

/**
 * Uppercases only ASCII lowercase letters (a-z).
 * Non-ASCII characters (such as U+017F "ſ") are intentionally left unchanged
 * so case-folding never disguises unexpected characters as valid A-Z letters.
 */
export function uppercaseAscii(value) {
  return value.replace(/[a-z]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 32),
  );
}

/**
 * Prepares raw multi-line input according to Section 3.1 (with ASCII-only uppercasing).
 * Blank lines are omitted while preserving 1-based original line numbers.
 */
export function prepareInput(rawInput) {
  if (typeof rawInput !== 'string' || rawInput.length === 0) {
    return [];
  }

  const lines = rawInput.split(LINE_SPLIT_REGEX);
  const prepared = [];

  for (let index = 0; index < lines.length; index += 1) {
    const cleaned = lines[index].replace(ZERO_WIDTH_REGEX, '').trim();
    if (cleaned.length === 0) {
      continue;
    }

    prepared.push({
      lineNumber: index + 1,
      raw: cleaned,
      normalized: uppercaseAscii(cleaned),
    });
  }

  return prepared;
}
