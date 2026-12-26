import { createError } from './messages.js';

const LLPIN_VALID_REGEX = /^[A-Z]{3}-?[0-9]{4}$/;
const CIN_PREFIX_REGEX = /^[LU][0-9]/;
const LLPIN_BAD_SEPARATOR_REGEX = /^[A-Z]{3}[^A-Z0-9]+[0-9]{4}$/;
const LLPIN_LIKE_REGEX = /^[A-Z]+[^A-Z0-9]*[0-9]+$/;

const ALLOWED_CIN_CHAR_REGEX = /^[A-Z0-9]$/;
const LISTING_STATUS_REGEX = /^[LU]$/;
const FIVE_DIGITS_REGEX = /^[0-9]{5}$/;
const TWO_LETTERS_REGEX = /^[A-Z]{2}$/;
const FOUR_DIGITS_REGEX = /^[0-9]{4}$/;
const THREE_LETTERS_REGEX = /^[A-Z]{3}$/;
const SIX_DIGITS_REGEX = /^[0-9]{6}$/;

/**
 * Returns the current calendar year in the Asia/Kolkata time zone.
 */
export function getCurrentYearInKolkata(date = new Date()) {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
  }).format(date);

  return Number(formatted);
}

function formatLlpin(normalized) {
  return `${normalized.slice(0, 3)}-${normalized.slice(-4)}`;
}

function validateCin(normalized, currentYear) {
  // 1. Any character outside A-Z0-9 -> E01 (first offending character only).
  const chars = Array.from(normalized);
  const badIndex = chars.findIndex((char) => !ALLOWED_CIN_CHAR_REGEX.test(char));

  if (badIndex !== -1) {
    return {
      status: 'invalid',
      kind: 'cin',
      errors: [
        createError('E01', {
          char: chars[badIndex],
          position: badIndex + 1,
        }),
      ],
    };
  }

  // 2. Length must be 21 -> E02.
  if (chars.length !== 21) {
    return {
      status: 'invalid',
      kind: 'cin',
      errors: [createError('E02', { length: chars.length })],
    };
  }

  // 3. Check all six segments and collect every failure.
  const listing = normalized.slice(0, 1);
  const industry = normalized.slice(1, 6);
  const state = normalized.slice(6, 8);
  const year = normalized.slice(8, 12);
  const companyType = normalized.slice(12, 15);
  const regNumber = normalized.slice(15, 21);

  const errors = [];

  if (!LISTING_STATUS_REGEX.test(listing)) {
    errors.push(createError('E03', { value: listing }));
  }
  if (!FIVE_DIGITS_REGEX.test(industry)) {
    errors.push(createError('E04', { value: industry }));
  }
  if (!TWO_LETTERS_REGEX.test(state)) {
    errors.push(createError('E05', { value: state }));
  }
  if (!FOUR_DIGITS_REGEX.test(year)) {
    errors.push(createError('E06', { value: year }));
  }
  if (!THREE_LETTERS_REGEX.test(companyType)) {
    errors.push(createError('E08', { value: companyType }));
  }
  if (!SIX_DIGITS_REGEX.test(regNumber)) {
    errors.push(createError('E09', { value: regNumber }));
  }

  if (errors.length > 0) {
    return { status: 'invalid', kind: 'cin', errors };
  }

  // 4. App sanity check: year 0000 is rejected -> E13.
  if (year === '0000') {
    return {
      status: 'invalid',
      kind: 'cin',
      errors: [createError('E13')],
    };
  }

  // 5. App sanity check: future year relative to Asia/Kolkata is rejected -> E07.
  if (Number(year) > currentYear) {
    return {
      status: 'invalid',
      kind: 'cin',
      errors: [createError('E07', { value: year, currentYear })],
    };
  }

  // 6. Structurally valid CIN.
  return {
    status: 'valid_cin',
    kind: 'cin',
    normalized,
    segments: {
      listing,
      industry,
      state,
      year,
      companyType,
      regNumber,
    },
    errors: [],
  };
}

/**
 * Validates a single normalized line (Sections 3.2 and 3.3).
 * Intentionally independent of state and company type lookup maps.
 */
export function validateLine(normalized, options = {}) {
  const currentYear = options.currentYear ?? getCurrentYearInKolkata();

  // 1. Valid LLPIN (with or without one hyphen).
  if (LLPIN_VALID_REGEX.test(normalized)) {
    return {
      status: 'valid_llpin',
      kind: 'llpin',
      normalized,
      llpinDisplay: formatLlpin(normalized),
      errors: [],
    };
  }

  // 2. CIN attempt.
  if (CIN_PREFIX_REGEX.test(normalized) || Array.from(normalized).length >= 15) {
    return validateCin(normalized, currentYear);
  }

  // 3. LLPIN with invalid separator characters.
  if (LLPIN_BAD_SEPARATOR_REGEX.test(normalized)) {
    return {
      status: 'invalid',
      kind: 'llpin',
      errors: [createError('E10')],
    };
  }

  // 4. Looks like an LLPIN but wrong letter/digit counts.
  if (LLPIN_LIKE_REGEX.test(normalized)) {
    return {
      status: 'invalid',
      kind: 'llpin',
      errors: [createError('E11')],
    };
  }

  // 5. Anything else.
  return {
    status: 'invalid',
    kind: 'unknown',
    errors: [createError('E12')],
  };
}
