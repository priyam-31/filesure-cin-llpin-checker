export const EMPTY_INPUT_MESSAGE = 'Paste at least one CIN or LLPIN, one per line.';

export const CIN_NOTE =
  'Based on the CIN as entered. Details may have changed since it was issued.';

export const STATE_COMMON_NOTE =
  'Commonly used code mapping, not officially verified';

export const STATE_UNCONFIRMED_NOTE =
  'This code mapping has not been confirmed';

export const LLPIN_ENTITY_LABEL = 'LLP (based on the number’s format)';
export const LLPIN_NOT_ENCODED = 'Not encoded in an LLPIN';

export const DISCLAIMER_TEXT =
  'This tool checks the format of CINs and LLPINs and interprets their parts using commonly observed conventions. It does not search MCA records. A valid format does not mean the company or LLP exists, is active or matches any name. Confirm details on the MCA portal.';

export const MCA_PORTAL_URL = 'https://www.mca.gov.in';

export const STATUS_BADGES = {
  valid: 'Format valid',
  valid_with_warning: 'Format valid, check code',
  invalid: 'Invalid format',
};

const ERROR_TEMPLATES = {
  E01: ({ char, position }) =>
    `Unexpected character “${char}” at position ${position}. A CIN uses only letters and digits.`,
  E02: ({ length }) =>
    `A CIN has 21 characters. This entry has ${length}.`,
  E03: ({ value }) => `Position 1 must be L or U. Found “${value}”.`,
  E04: ({ value }) =>
    `Positions 2–6 (industry code) must be digits. Found “${value}”.`,
  E05: ({ value }) =>
    `Positions 7–8 (state code) must be letters. Found “${value}”.`,
  E06: ({ value }) =>
    `Positions 9–12 (year) must be digits. Found “${value}”.`,
  E07: ({ value, currentYear }) =>
    `Year ${value} is later than ${currentYear}. This is our app’s sanity check, not an official MCA rule.`,
  E08: ({ value }) =>
    `Positions 13–15 (company type) must be letters. Found “${value}”.`,
  E09: ({ value }) =>
    `Positions 16–21 (registration number) must be digits. Found “${value}”.`,
  E10: () =>
    'For an LLPIN, use three letters and four digits, with or without one hyphen, such as AAA-1234.',
  E11: () =>
    'This looks like an LLPIN, but the expected format is three letters followed by four digits, such as AAA-1234.',
  E12: () =>
    'Not recognised as a CIN or LLPIN. Enter a 21-character CIN or an LLPIN such as AAA-1234.',
  E13: () =>
    'Year 0000 is not accepted. This is our app’s sanity check, not an official MCA rule.',
};

const WARNING_TEMPLATES = {
  W01: ({ value }) =>
    `State code “${value}” is not in our list. The number may still be genuine; check it against the source document.`,
  W02: ({ value }) =>
    `Company type code “${value}” is not in our list. The number may still be genuine; check it against the source document.`,
};

export function createError(code, params = {}) {
  const formatter = ERROR_TEMPLATES[code];
  if (!formatter) {
    throw new Error(`Unknown error code: ${code}`);
  }
  return { code, message: formatter(params) };
}

export function createWarning(code, params = {}) {
  const formatter = WARNING_TEMPLATES[code];
  if (!formatter) {
    throw new Error(`Unknown warning code: ${code}`);
  }
  return { code, message: formatter(params) };
}
