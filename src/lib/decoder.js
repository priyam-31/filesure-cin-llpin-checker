import { COMPANY_TYPES } from './data/companyTypes.js';
import { STATE_CODES } from './data/stateCodes.js';
import {
  CIN_NOTE,
  LLPIN_ENTITY_LABEL,
  LLPIN_NOT_ENCODED,
  STATE_COMMON_NOTE,
  STATE_UNCONFIRMED_NOTE,
  createWarning,
} from './messages.js';

const LISTING_LABELS = Object.freeze({
  L: 'Listed',
  U: 'Unlisted',
});

function decodeState(code, warnings) {
  const entry = STATE_CODES[code];

  if (!entry) {
    warnings.push(createWarning('W01', { value: code }));
    return {
      key: 'state',
      label: 'State',
      value: `${code}: Could not decode`,
      note: null,
      muted: false,
      monospace: false,
      code,
    };
  }

  if (entry.ui === 'common') {
    return {
      key: 'state',
      label: 'State',
      value: entry.name,
      note: STATE_COMMON_NOTE,
      muted: false,
      monospace: false,
      code,
    };
  }

  return {
    key: 'state',
    label: 'State',
    value: `${entry.name} (unconfirmed)`,
    note: STATE_UNCONFIRMED_NOTE,
    muted: false,
    monospace: false,
    code,
  };
}

function decodeCompanyType(code, warnings) {
  const entry = COMPANY_TYPES[code];

  if (!entry) {
    warnings.push(createWarning('W02', { value: code }));
    return {
      key: 'companyType',
      label: 'Company type',
      value: `${code}: Not decoded`,
      note: null,
      muted: false,
      monospace: false,
      code,
    };
  }

  return {
    key: 'companyType',
    label: 'Company type',
    value: entry.display,
    note: null,
    muted: false,
    monospace: false,
    code,
  };
}

/**
 * Decodes a validated CIN or LLPIN result (Sections 5.1–5.4).
 * Never runs on invalid input and never turns a valid result into an invalid one.
 */
export function decodeResult(validationResult) {
  if (validationResult.status === 'valid_llpin') {
    return {
      entity: 'LLP',
      displayValue: validationResult.llpinDisplay,
      warnings: [],
      note: null,
      fields: [
        {
          key: 'entity',
          label: 'Entity',
          value: LLPIN_ENTITY_LABEL,
          note: null,
          muted: false,
          monospace: false,
        },
        {
          key: 'llpin',
          label: 'LLPIN',
          value: validationResult.llpinDisplay,
          note: null,
          muted: false,
          monospace: true,
        },
        {
          key: 'listingStatus',
          label: 'Listing status',
          value: LLPIN_NOT_ENCODED,
          note: null,
          muted: true,
          monospace: false,
        },
        {
          key: 'state',
          label: 'State',
          value: LLPIN_NOT_ENCODED,
          note: null,
          muted: true,
          monospace: false,
        },
        {
          key: 'year',
          label: 'Year of incorporation',
          value: LLPIN_NOT_ENCODED,
          note: null,
          muted: true,
          monospace: false,
        },
        {
          key: 'companyType',
          label: 'Company type',
          value: LLPIN_NOT_ENCODED,
          note: null,
          muted: true,
          monospace: false,
        },
        {
          key: 'industryCode',
          label: 'Industry code',
          value: LLPIN_NOT_ENCODED,
          note: null,
          muted: true,
          monospace: false,
        },
        {
          key: 'regNumber',
          label: 'Registration number',
          value: LLPIN_NOT_ENCODED,
          note: null,
          muted: true,
          monospace: false,
        },
      ],
    };
  }

  if (validationResult.status === 'valid_cin') {
    const { listing, industry, state, year, companyType, regNumber } =
      validationResult.segments;
    const warnings = [];

    return {
      entity: 'Company',
      displayValue: validationResult.normalized,
      warnings,
      note: CIN_NOTE,
      fields: [
        {
          key: 'entity',
          label: 'Entity',
          value: 'Company',
          note: null,
          muted: false,
          monospace: false,
        },
        {
          key: 'listingStatus',
          label: 'Listing status',
          value: LISTING_LABELS[listing],
          note: null,
          muted: false,
          monospace: false,
          code: listing,
        },
        {
          key: 'industryCode',
          label: 'Industry code',
          value: industry,
          note: null,
          muted: false,
          monospace: true,
        },
        decodeState(state, warnings),
        {
          key: 'year',
          label: 'Year of incorporation',
          value: year,
          note: null,
          muted: false,
          monospace: true,
        },
        decodeCompanyType(companyType, warnings),
        {
          key: 'regNumber',
          label: 'Registration number',
          value: regNumber,
          note: null,
          muted: false,
          monospace: true,
        },
      ],
    };
  }

  throw new Error(
    `decodeResult requires a valid validation result, received "${validationResult?.status}".`,
  );
}
