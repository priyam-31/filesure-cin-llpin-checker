/**
 * Company type code mappings from Section 5.4 of docs/REFERENCE.md.
 * Codes with warning: false are listed as "[U]" and produce neither errors nor warnings.
 */
export const COMPANY_TYPES = Object.freeze({
  PTC: Object.freeze({ display: 'Private company', decoded: true }),
  PLC: Object.freeze({ display: 'Public company', decoded: true }),
  GOI: Object.freeze({ display: 'Government company', decoded: true }),
  FTC: Object.freeze({ display: 'Subsidiary of a foreign company', decoded: true }),
  NPL: Object.freeze({ display: 'Not-for-profit (Section 8) company', decoded: true }),
  OPC: Object.freeze({ display: 'Commonly indicates a one person company', decoded: true }),
  SGC: Object.freeze({ display: 'Commonly indicates a state government company', decoded: true }),

  // Unverified / conflicting codes: displayed as "{CODE}: Not decoded", never errors or warnings.
  FLC: Object.freeze({ display: 'FLC: Not decoded', decoded: false }),
  GAP: Object.freeze({ display: 'GAP: Not decoded', decoded: false }),
  GAT: Object.freeze({ display: 'GAT: Not decoded', decoded: false }),
  ULL: Object.freeze({ display: 'ULL: Not decoded', decoded: false }),
  ULT: Object.freeze({ display: 'ULT: Not decoded', decoded: false }),
});
