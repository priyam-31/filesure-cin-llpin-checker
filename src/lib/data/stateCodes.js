/**
 * State code mappings from Section 5.3 of docs/REFERENCE.md.
 * None of these mappings has been verified against an official MCA source.
 */
export const STATE_CODES = Object.freeze({
  // Common (11)
  TG: Object.freeze({ name: 'Telangana', ui: 'common' }),
  AP: Object.freeze({ name: 'Andhra Pradesh', ui: 'common' }),
  DL: Object.freeze({ name: 'Delhi', ui: 'common' }),
  GJ: Object.freeze({ name: 'Gujarat', ui: 'common' }),
  HR: Object.freeze({ name: 'Haryana', ui: 'common' }),
  KA: Object.freeze({ name: 'Karnataka', ui: 'common' }),
  MH: Object.freeze({ name: 'Maharashtra', ui: 'common' }),
  UP: Object.freeze({ name: 'Uttar Pradesh', ui: 'common' }),
  CT: Object.freeze({ name: 'Chhattisgarh', ui: 'common' }),
  OR: Object.freeze({ name: 'Odisha', ui: 'common' }),
  UR: Object.freeze({ name: 'Uttarakhand', ui: 'common' }),

  // Unconfirmed (24)
  TS: Object.freeze({ name: 'Telangana', ui: 'unconfirmed' }),
  OD: Object.freeze({ name: 'Odisha', ui: 'unconfirmed' }),
  UT: Object.freeze({ name: 'Uttarakhand', ui: 'unconfirmed' }),
  AR: Object.freeze({ name: 'Arunachal Pradesh', ui: 'unconfirmed' }),
  AS: Object.freeze({ name: 'Assam', ui: 'unconfirmed' }),
  BR: Object.freeze({ name: 'Bihar', ui: 'unconfirmed' }),
  CH: Object.freeze({ name: 'Chandigarh', ui: 'unconfirmed' }),
  GA: Object.freeze({ name: 'Goa', ui: 'unconfirmed' }),
  HP: Object.freeze({ name: 'Himachal Pradesh', ui: 'unconfirmed' }),
  JH: Object.freeze({ name: 'Jharkhand', ui: 'unconfirmed' }),
  JK: Object.freeze({ name: 'Jammu and Kashmir', ui: 'unconfirmed' }),
  KL: Object.freeze({ name: 'Kerala', ui: 'unconfirmed' }),
  ML: Object.freeze({ name: 'Meghalaya', ui: 'unconfirmed' }),
  MN: Object.freeze({ name: 'Manipur', ui: 'unconfirmed' }),
  MP: Object.freeze({ name: 'Madhya Pradesh', ui: 'unconfirmed' }),
  MZ: Object.freeze({ name: 'Mizoram', ui: 'unconfirmed' }),
  NL: Object.freeze({ name: 'Nagaland', ui: 'unconfirmed' }),
  PB: Object.freeze({ name: 'Punjab', ui: 'unconfirmed' }),
  PY: Object.freeze({ name: 'Puducherry', ui: 'unconfirmed' }),
  RJ: Object.freeze({ name: 'Rajasthan', ui: 'unconfirmed' }),
  SK: Object.freeze({ name: 'Sikkim', ui: 'unconfirmed' }),
  TN: Object.freeze({ name: 'Tamil Nadu', ui: 'unconfirmed' }),
  TR: Object.freeze({ name: 'Tripura', ui: 'unconfirmed' }),
  WB: Object.freeze({ name: 'West Bengal', ui: 'unconfirmed' }),
});
