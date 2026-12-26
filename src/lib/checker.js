import { decodeResult } from './decoder.js';
import { STATUS_BADGES } from './messages.js';
import { prepareInput } from './normalize.js';
import { validateLine } from './validator.js';

/**
 * Checks a multi-line batch of CINs and LLPINs: normalize -> validate -> decode.
 */
export function checkBatch(rawInput, options = {}) {
  const preparedLines = prepareInput(rawInput);
  const results = [];
  const summary = {
    total: 0,
    valid: 0,
    validWithWarning: 0,
    invalid: 0,
  };

  for (const line of preparedLines) {
    const validation = validateLine(line.normalized, options);
    summary.total += 1;

    if (validation.status === 'invalid') {
      summary.invalid += 1;
      results.push({
        lineNumber: line.lineNumber,
        input: line.raw,
        normalized: line.normalized,
        displayValue: line.raw,
        status: 'invalid',
        badge: STATUS_BADGES.invalid,
        entity: null,
        fields: [],
        errors: validation.errors,
        warnings: [],
        note: null,
      });
      continue;
    }

    const decoded = decodeResult(validation);
    const hasWarnings = decoded.warnings.length > 0;
    const status = hasWarnings ? 'valid_with_warning' : 'valid';

    if (hasWarnings) {
      summary.validWithWarning += 1;
    } else {
      summary.valid += 1;
    }

    results.push({
      lineNumber: line.lineNumber,
      input: line.raw,
      normalized: line.normalized,
      displayValue: decoded.displayValue,
      status,
      badge: STATUS_BADGES[status],
      entity: decoded.entity,
      fields: decoded.fields,
      errors: [],
      warnings: decoded.warnings,
      note: decoded.note,
    });
  }

  return {
    results,
    summary,
    isEmpty: results.length === 0,
  };
}
