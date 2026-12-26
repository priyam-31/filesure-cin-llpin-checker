import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { checkBatch } from '../lib/checker.js';
import { decodeResult } from '../lib/decoder.js';
import { prepareInput, uppercaseAscii } from '../lib/normalize.js';
import { validateLine } from '../lib/validator.js';

const CURRENT_YEAR = 2026;

function checkSingle(input, currentYear = CURRENT_YEAR) {
  const { results } = checkBatch(input, { currentYear });
  expect(results).toHaveLength(1);
  return results[0];
}

function fieldValue(result, key) {
  const field = result.fields.find((item) => item.key === key);
  expect(field, `Expected field "${key}" to exist`).toBeDefined();
  return field.value;
}

function fieldObject(result, key) {
  const field = result.fields.find((item) => item.key === key);
  expect(field, `Expected field "${key}" to exist`).toBeDefined();
  return field;
}

describe('Specification test cases (1–25, currentYear = 2026)', () => {
  it('Test 1: valid unlisted Maharashtra private company CIN', () => {
    const result = checkSingle('U99999MH2020PTC999999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.displayValue).toBe('U99999MH2020PTC999999');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.note).toBe(
      'Based on the CIN as entered. Details may have changed since it was issued.',
    );

    expect(fieldValue(result, 'entity')).toBe('Company');
    expect(fieldValue(result, 'listingStatus')).toBe('Unlisted');
    expect(fieldValue(result, 'industryCode')).toBe('99999');
    expect(fieldObject(result, 'state')).toMatchObject({
      value: 'Maharashtra',
      note: 'Commonly used code mapping, not officially verified',
    });
    expect(fieldValue(result, 'year')).toBe('2020');
    expect(fieldValue(result, 'companyType')).toBe('Private company');
    expect(fieldValue(result, 'regNumber')).toBe('999999');
  });

  it('Test 2: trims surrounding spaces and uppercases ASCII letters', () => {
    const result = checkSingle('  u99999dl2015plc999999  ');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.displayValue).toBe('U99999DL2015PLC999999');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(fieldObject(result, 'state')).toMatchObject({
      value: 'Delhi',
      note: 'Commonly used code mapping, not officially verified',
    });
    expect(fieldValue(result, 'year')).toBe('2015');
    expect(fieldValue(result, 'companyType')).toBe('Public company');
  });

  it('Test 3: valid listed Karnataka public company CIN', () => {
    const result = checkSingle('L99999KA2001PLC999999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(fieldValue(result, 'listingStatus')).toBe('Listed');
    expect(fieldValue(result, 'state')).toBe('Karnataka');
    expect(fieldValue(result, 'year')).toBe('2001');
    expect(fieldValue(result, 'companyType')).toBe('Public company');
  });

  it('Test 4: valid listed PTC with no pairing warning', () => {
    const result = checkSingle('L99999MH2020PTC999999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(fieldValue(result, 'listingStatus')).toBe('Listed');
    expect(fieldValue(result, 'companyType')).toBe('Private company');
  });

  it('Test 5: valid current-year boundary (2026) and OPC label', () => {
    const result = checkSingle('U99999GJ2026OPC999999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(fieldValue(result, 'state')).toBe('Gujarat');
    expect(fieldValue(result, 'year')).toBe('2026');
    expect(fieldValue(result, 'companyType')).toBe(
      'Commonly indicates a one person company',
    );
  });

  it('Test 6: unconfirmed state code TN stays valid with no warning', () => {
    const result = checkSingle('U99999TN2010PTC999999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(fieldObject(result, 'state')).toMatchObject({
      value: 'Tamil Nadu (unconfirmed)',
      note: 'This code mapping has not been confirmed',
    });
  });

  it('Test 7: unknown state code ZZ yields valid_with_warning and exact W01 message', () => {
    const result = checkSingle('U99999ZZ2020PTC999999');

    expect(result.status).toBe('valid_with_warning');
    expect(result.badge).toBe('Format valid, check code');
    expect(result.errors).toEqual([]);
    expect(fieldValue(result, 'state')).toBe('ZZ: Could not decode');
    expect(result.warnings).toEqual([
      {
        code: 'W01',
        message:
          'State code “ZZ” is not in our list. The number may still be genuine; check it against the source document.',
      },
    ]);
  });

  it('Test 8: unknown company type XYZ yields valid_with_warning and exact W02 message', () => {
    const result = checkSingle('U99999MH2020XYZ999999');

    expect(result.status).toBe('valid_with_warning');
    expect(result.badge).toBe('Format valid, check code');
    expect(result.errors).toEqual([]);
    expect(fieldValue(result, 'companyType')).toBe('XYZ: Not decoded');
    expect(result.warnings).toEqual([
      {
        code: 'W02',
        message:
          'Company type code “XYZ” is not in our list. The number may still be genuine; check it against the source document.',
      },
    ]);
  });

  it('Test 9: conflicting company type ULL stays valid with no warning', () => {
    const result = checkSingle('U99999MH2020ULL999999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(fieldValue(result, 'companyType')).toBe('ULL: Not decoded');
  });

  it('Test 10: year 0000 is invalid with exact E13 message', () => {
    const result = checkSingle('U99999MH0000PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E13',
        message:
          'Year 0000 is not accepted. This is our app’s sanity check, not an official MCA rule.',
      },
    ]);
  });

  it('Test 11: future year 2027 (with currentYear = 2026) is invalid with exact E07 message', () => {
    const result = checkSingle('U99999MH2027PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E07',
        message:
          'Year 2027 is later than 2026. This is our app’s sanity check, not an official MCA rule.',
      },
    ]);
  });

  it('Test 12: 20-character CIN is invalid with exact E02 message', () => {
    const result = checkSingle('U99999MH2020PTC99999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E02',
        message: 'A CIN has 21 characters. This entry has 20.',
      },
    ]);
  });

  it('Test 13: 22-character CIN is invalid with exact E02 message', () => {
    const result = checkSingle('U99999MH2020PTC9999990');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E02',
        message: 'A CIN has 21 characters. This entry has 22.',
      },
    ]);
  });

  it('Test 14: invalid listing status X yields exact E03 message', () => {
    const result = checkSingle('X99999MH2020PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E03',
        message: 'Position 1 must be L or U. Found “X”.',
      },
    ]);
  });

  it('Test 15: letter in industry code yields exact E04 message', () => {
    const result = checkSingle('U9999AMH2020PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E04',
        message: 'Positions 2–6 (industry code) must be digits. Found “9999A”.',
      },
    ]);
  });

  it('Test 16: digit in state code yields exact E05 message', () => {
    const result = checkSingle('U99999M12020PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E05',
        message: 'Positions 7–8 (state code) must be letters. Found “M1”.',
      },
    ]);
  });

  it('Test 17: letter O in year yields exact E06 message', () => {
    const result = checkSingle('U99999MH2O20PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E06',
        message: 'Positions 9–12 (year) must be digits. Found “2O20”.',
      },
    ]);
  });

  it('Test 18: hyphen in CIN yields exact E01 message with position 7', () => {
    const result = checkSingle('U99999-MH2020PTC999999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E01',
        message:
          'Unexpected character “-” at position 7. A CIN uses only letters and digits.',
      },
    ]);
  });

  it('Test 19: valid LLPIN AAA-9999 marks all other fields Not encoded in an LLPIN', () => {
    const result = checkSingle('AAA-9999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.displayValue).toBe('AAA-9999');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.note).toBeNull();

    expect(fieldValue(result, 'entity')).toBe('LLP (based on the number’s format)');
    expect(fieldValue(result, 'llpin')).toBe('AAA-9999');

    const nonEncodedKeys = [
      'listingStatus',
      'state',
      'year',
      'companyType',
      'industryCode',
      'regNumber',
    ];
    for (const key of nonEncodedKeys) {
      const field = fieldObject(result, key);
      expect(field.value).toBe('Not encoded in an LLPIN');
      expect(field.muted).toBe(true);
    }
  });

  it('Test 20: lowercase unhyphenated LLPIN aaa9999 displays as AAA-9999', () => {
    const result = checkSingle('aaa9999');

    expect(result.status).toBe('valid');
    expect(result.badge).toBe('Format valid');
    expect(result.displayValue).toBe('AAA-9999');
    expect(fieldValue(result, 'llpin')).toBe('AAA-9999');
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('Test 21: space-separated LLPIN AAA 9999 yields exact E10 message', () => {
    const result = checkSingle('AAA 9999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.displayValue).toBe('AAA 9999');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E10',
        message:
          'For an LLPIN, use three letters and four digits, with or without one hyphen, such as AAA-1234.',
      },
    ]);
  });

  it('Test 22: AA-9999 yields exact E11 message', () => {
    const result = checkSingle('AA-9999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E11',
        message:
          'This looks like an LLPIN, but the expected format is three letters followed by four digits, such as AAA-1234.',
      },
    ]);
  });

  it('Test 23: AAA-999 yields exact E11 message', () => {
    const result = checkSingle('AAA-999');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E11',
        message:
          'This looks like an LLPIN, but the expected format is three letters followed by four digits, such as AAA-1234.',
      },
    ]);
  });

  it('Test 24: HELLO yields exact E12 message', () => {
    const result = checkSingle('HELLO');

    expect(result.status).toBe('invalid');
    expect(result.badge).toBe('Invalid format');
    expect(result.fields).toEqual([]);
    expect(result.errors).toEqual([
      {
        code: 'E12',
        message:
          'Not recognised as a CIN or LLPIN. Enter a 21-character CIN or an LLPIN such as AAA-1234.',
      },
    ]);
  });

  it('Test 25: preserves original line numbers across blank lines', () => {
    const input = 'U99999MH2020PTC999999\n\n\nAAA-9999';
    const { results, summary, isEmpty } = checkBatch(input, {
      currentYear: CURRENT_YEAR,
    });

    expect(isEmpty).toBe(false);
    expect(results).toHaveLength(2);
    expect(results[0].lineNumber).toBe(1);
    expect(results[0].entity).toBe('Company');
    expect(results[1].lineNumber).toBe(4);
    expect(results[1].entity).toBe('LLP');
    expect(summary).toEqual({
      total: 2,
      valid: 2,
      validWithWarning: 0,
      invalid: 0,
    });
  });
});

describe('ASCII-only uppercasing amendment (Section 3.1)', () => {
  it('does not fold long s "ſ" (U+017F) into ASCII "S"', () => {
    expect(uppercaseAscii('ſ')).toBe('ſ');
    expect(uppercaseAscii('u99999mh2020ptſ999999')).toBe('U99999MH2020PTſ999999');

    const prepared = prepareInput('U99999MH2020PTſ999999');
    expect(prepared).toEqual([
      {
        lineNumber: 1,
        raw: 'U99999MH2020PTſ999999',
        normalized: 'U99999MH2020PTſ999999',
      },
    ]);

    const cinResult = checkSingle('U99999MH2020PTſ999999');
    expect(cinResult.status).toBe('invalid');
    expect(cinResult.errors).toEqual([
      {
        code: 'E01',
        message:
          'Unexpected character “ſ” at position 15. A CIN uses only letters and digits.',
      },
    ]);

    const llpinResult = checkSingle('aaſ-9999');
    expect(llpinResult.status).toBe('invalid');
    expect(llpinResult.displayValue).toBe('aaſ-9999');
    expect(llpinResult.normalized).toBe('AAſ-9999');
    expect(llpinResult.errors).toEqual([
      {
        code: 'E11',
        message:
          'This looks like an LLPIN, but the expected format is three letters followed by four digits, such as AAA-1234.',
      },
    ]);
  });
});

describe('Additional coverage of spec rules', () => {
  it('collects all failing CIN segment errors in a single pass (E03, E04, E05, E06, E08, E09)', () => {
    const result = checkSingle('X9999AM12O20P1C99999A');

    expect(result.status).toBe('invalid');
    expect(result.errors).toEqual([
      { code: 'E03', message: 'Position 1 must be L or U. Found “X”.' },
      {
        code: 'E04',
        message: 'Positions 2–6 (industry code) must be digits. Found “9999A”.',
      },
      {
        code: 'E05',
        message: 'Positions 7–8 (state code) must be letters. Found “M1”.',
      },
      {
        code: 'E06',
        message: 'Positions 9–12 (year) must be digits. Found “2O20”.',
      },
      {
        code: 'E08',
        message: 'Positions 13–15 (company type) must be letters. Found “P1C”.',
      },
      {
        code: 'E09',
        message:
          'Positions 16–21 (registration number) must be digits. Found “99999A”.',
      },
    ]);
  });

  it('supports both W01 and W02 warnings on the same valid CIN', () => {
    const result = checkSingle('U99999ZZ2020XYZ999999');

    expect(result.status).toBe('valid_with_warning');
    expect(result.badge).toBe('Format valid, check code');
    expect(result.warnings).toEqual([
      {
        code: 'W01',
        message:
          'State code “ZZ” is not in our list. The number may still be genuine; check it against the source document.',
      },
      {
        code: 'W02',
        message:
          'Company type code “XYZ” is not in our list. The number may still be genuine; check it against the source document.',
      },
    ]);
  });

  it('treats FLC, GAP, GAT, ULL, and ULT as Not decoded with no warnings', () => {
    for (const code of ['FLC', 'GAP', 'GAT', 'ULL', 'ULT']) {
      const result = checkSingle(`U99999MH2020${code}999999`);
      expect(result.status).toBe('valid');
      expect(result.warnings).toEqual([]);
      expect(fieldValue(result, 'companyType')).toBe(`${code}: Not decoded`);
    }
  });

  it('rejects AAA/1234 and AAA--1234 with exact E10 message', () => {
    const expected = [
      {
        code: 'E10',
        message:
          'For an LLPIN, use three letters and four digits, with or without one hyphen, such as AAA-1234.',
      },
    ];
    expect(checkSingle('AAA/1234').errors).toEqual(expected);
    expect(checkSingle('AAA--1234').errors).toEqual(expected);
  });

  it('strips zero-width characters, NBSP, and handles CRLF/CR line breaks', () => {
    const input = '\u200B\u00A0U99999MH2020PTC000123\uFEFF\r\n\u200C\u200D\u00A0\rAAA-0001';
    const { results } = checkBatch(input, { currentYear: CURRENT_YEAR });

    expect(results).toHaveLength(2);
    expect(results[0].lineNumber).toBe(1);
    expect(results[0].status).toBe('valid');
    expect(fieldValue(results[0], 'regNumber')).toBe('000123');
    expect(results[1].lineNumber).toBe(3);
    expect(results[1].displayValue).toBe('AAA-0001');
  });

  it('handles empty or whitespace-only input cleanly', () => {
    expect(checkBatch('')).toEqual({
      results: [],
      summary: { total: 0, valid: 0, validWithWarning: 0, invalid: 0 },
      isEmpty: true,
    });
    expect(checkBatch('  \n\u200B\r\n\u00A0 ')).toEqual({
      results: [],
      summary: { total: 0, valid: 0, validWithWarning: 0, invalid: 0 },
      isEmpty: true,
    });
  });

  it('keeps validator independent of decoding maps and blocks decoding invalid results', () => {
    const currentDir = path.dirname(fileURLToPath(import.meta.url));
    const validatorSource = readFileSync(
      path.join(currentDir, '../lib/validator.js'),
      'utf8',
    );
    expect(validatorSource).not.toMatch(/stateCodes|companyTypes|decoder/);

    const invalid = validateLine('HELLO', { currentYear: CURRENT_YEAR });
    expect(() => decodeResult(invalid)).toThrow();
  });
});
