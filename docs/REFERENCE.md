# CIN and LLPIN checker: developer reference

Prepared 24 December 2026. This file is the specification. Validation decides whether a string has an accepted shape. Decoding describes what its parts commonly mean. Neither checks MCA records.

**Confidence labels**
- **[O]** Officially documented
- **[S]** Supported by multiple reliable secondary sources
- **[C]** Commonly observed convention
- **[U]** Unverified or conflicting

No MCA specification of the CIN segments was found during this research.

## 1. CIN structure [C]

21 characters after normalisation. Positions count from 1.

| Positions | Segment | Accepted characters |
|---|---|---|
| 1 | Listing status | `L` or `U` |
| 2–6 | Industry (NIC) code | `0-9` |
| 7–8 | State code | `A-Z` |
| 9–12 | Year of incorporation | `0-9` |
| 13–15 | Company type code | `A-Z` |
| 16–21 | Registration number | `0-9` |

Sources: [Remunance](https://remunance.com/glossary/corporate-identification-number-cin/), [Ventureasy](https://ventureasy.com/blog/company-registration-number-format-in-india-complete-guide) (both commercial sites). That the Registrar allots a CIN is [O] under [Companies Act s.7(3)](https://future.indiankanoon.org/doc/172526281/) (third-party copy), which does not define this layout.

## 2. LLPIN structure [S]

Three letters and four digits, shown as `AAA-1234`. This is a commonly used format, **not a confirmed MCA specification**.

| Input | Accepted | Displayed as |
|---|---|---|
| `AAA-1234` | Yes | `AAA-1234` |
| `AAA1234` | Yes | `AAA-1234` |
| `aaa-1234`, surrounding spaces | Yes | `AAA-1234` |
| `AAA 1234`, `AAA/1234`, `AAA--1234` | No | As entered |

Sources: an [ROC Kerala notice, third-party copy](https://taxguru.in/corporate-law/roc-kerala-lakshwadeep-proposes-to-striking-off-of-names-of-27-llps-list-attached.html), shows hyphenated numbers. The [LLP Rules, 2009](https://www.mca.gov.in/Ministry/pdf/LLPRulesasnotified.pdf) provide for an LLPIN in one consecutive series [O]; the excerpts seen show no pattern. Whether the hyphen is formally part of the identifier is [U]. Foreign LLP numbers (FLLPIN) are not supported.

## 3. Validation logic

Keep validation in its own module. It must not depend on the state or company type maps.

### 3.1 Preparing input

1. Split on line breaks (`\r\n`, `\n` or `\r`).
2. On each line, remove zero-width characters (U+200B, U+200C, U+200D, U+FEFF), then trim leading and trailing whitespace, including non-breaking spaces.
3. Ignore empty lines, but keep original line numbers for display.
4. Uppercase the line. Do not remove internal spaces or punctuation.

### 3.2 Classifying a line (first match wins)

1. Matches `^[A-Z]{3}-?[0-9]{4}$`: **valid LLPIN**. Stop.
2. Matches `^[LU][0-9]`, or is 15 characters or longer: **CIN attempt**. Run 3.3.
3. Matches `^[A-Z]{3}[^A-Z0-9]+[0-9]{4}$`: invalid, `E10`.
4. Matches `^[A-Z]+[^A-Z0-9]*[0-9]+$`: invalid, `E11`.
5. Anything else: invalid, `E12`.

### 3.3 CIN checks, in this order

1. Any character outside `A-Z0-9`: `E01` (first offending character only). Stop.
2. Length is not 21: `E02`. Stop.
3. Check all six segments and collect every failure: `E03` (position 1), `E04` (2–6), `E05` (7–8), `E06` (9–12), `E08` (13–15), `E09` (16–21). If any failed, stop.
4. Year is `0000`: `E13`. Stop.
5. Year is greater than the current year in the `Asia/Kolkata` time zone: `E07`. Stop.
6. Otherwise the format is valid. Run decoding.

**Year checks:** rejecting `0000` and future years are **sanity checks implemented by this app, not official MCA rules**. There is no other lower year limit.

**No other semantic checks:** do not compare listing status with company type, and do not reject any state or company type code made of the right number of letters.

## 4. Error messages (exact text)

Placeholders: `{n}` character count, `{c}` first offending character, `{p}` its position, `{v}` the segment as entered (uppercased), `{y}` current year.

| Code | Message |
|---|---|
| E01 | Unexpected character “{c}” at position {p}. A CIN uses only letters and digits. |
| E02 | A CIN has 21 characters. This entry has {n}. |
| E03 | Position 1 must be L or U. Found “{v}”. |
| E04 | Positions 2–6 (industry code) must be digits. Found “{v}”. |
| E05 | Positions 7–8 (state code) must be letters. Found “{v}”. |
| E06 | Positions 9–12 (year) must be digits. Found “{v}”. |
| E07 | Year {v} is later than {y}. This is our app’s sanity check, not an official MCA rule. |
| E08 | Positions 13–15 (company type) must be letters. Found “{v}”. |
| E09 | Positions 16–21 (registration number) must be digits. Found “{v}”. |
| E10 | For an LLPIN, use three letters and four digits, with or without one hyphen, such as AAA-1234. |
| E11 | This looks like an LLPIN, but the expected format is three letters followed by four digits, such as AAA-1234. |
| E12 | Not recognised as a CIN or LLPIN. Enter a 21-character CIN or an LLPIN such as AAA-1234. |
| E13 | Year 0000 is not accepted. This is our app’s sanity check, not an official MCA rule. |

## 5. Decoding logic

Decoding runs only after validation passes. It never changes a valid result into an invalid one. Keep it in its own module.

### 5.1 CIN fields

| Field | Display |
|---|---|
| Entity | Company |
| Listing status | `L` = Listed, `U` = Unlisted [C] |
| Industry code | The five digits, with no description |
| State | Section 5.3 |
| Year of incorporation | Positions 9–12 |
| Company type | Section 5.4 |
| Registration number | All six digits, keeping leading zeros |

Show this note with CIN results: “Based on the CIN as entered. Details may have changed since it was issued.”

### 5.2 LLPIN fields

An LLPIN result contains only the LLPIN and the entity type. Never derive, guess or default any other field.

| Field | Display |
|---|---|
| Entity | LLP (based on the number’s format) |
| LLPIN | `AAA-1234` form |
| Listing status | Not encoded in an LLPIN |
| State | Not encoded in an LLPIN |
| Year of incorporation | Not encoded in an LLPIN |
| Company type | Not encoded in an LLPIN |
| Industry code | Not encoded in an LLPIN |
| Registration number | Not encoded in an LLPIN |

Do not show “Unlisted” for an LLP, and do not run state or type lookups on its letters. Style “Not encoded” as muted text, not as an error.

### 5.3 State codes

**Recognised** means the code is in the table below. **Verified** means checked against an official MCA source. **No mapping below has been verified that way.** Do not use the words “verified”, “official” or “confirmed” next to a state.

Display by the “UI” column:
- **Common:** `{name}` followed by the note “Commonly used code mapping, not officially verified”.
- **Unconfirmed:** `{name} (unconfirmed)` with the note “This code mapping has not been confirmed”.

| Code | Name | Label | Evidence | UI |
|---|---|---|---|---|
| TG | Telangana | [S] | Reports of an MCA notice (source A) | Common |
| AP | Andhra Pradesh | [C] | Seen in CINs or examples during research | Common |
| DL | Delhi | [C] | Seen in CINs or examples during research | Common |
| GJ | Gujarat | [C] | Seen in CINs or examples during research | Common |
| HR | Haryana | [C] | Seen in CINs or examples during research | Common |
| KA | Karnataka | [C] | Seen in CINs or examples during research | Common |
| MH | Maharashtra | [C] | Seen in CINs or examples during research | Common |
| UP | Uttar Pradesh | [C] | Seen in CINs or examples during research | Common |
| CT | Chhattisgarh | [C] | Lookup tool (source B) | Common |
| OR | Odisha | [C] | Lookup tool (source B) | Common |
| UR | Uttarakhand | [C] | Lookup tool (source B) | Common |
| TS | Telangana | [U] | Newer code, mainly one explanation (source C) | Unconfirmed |
| OD | Odisha | [U] | Newer code, mainly one explanation (source C) | Unconfirmed |
| UT | Uttarakhand | [U] | Newer code, mainly one explanation (source C) | Unconfirmed |
| AR | Arunachal Pradesh | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| AS | Assam | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| BR | Bihar | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| CH | Chandigarh | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| GA | Goa | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| HP | Himachal Pradesh | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| JH | Jharkhand | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| JK | Jammu and Kashmir | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| KL | Kerala | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| ML | Meghalaya | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| MN | Manipur | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| MP | Madhya Pradesh | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| MZ | Mizoram | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| NL | Nagaland | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| PB | Punjab | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| PY | Puducherry | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| RJ | Rajasthan | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| SK | Sikkim | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| TN | Tamil Nadu | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| TR | Tripura | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |
| WB | West Bengal | [U] | Standard abbreviation, not checked in a CIN | Unconfirmed |

Any other two-letter code: display `{code}: Could not decode`, keep the CIN structurally valid, and add warning `W01`.

Sources:
- A: [TaxGuru report of the AP to TG change](https://taxguru.in/company-law/mca-cin-companies-located-telangana-state.html)
- B: [CIN and LLPIN lookup tool](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/)
- C: [FalconEbiz explanation](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)

### 5.4 Company type codes

| Code | Display | Label | Source |
|---|---|---|---|
| PTC | Private company | [S] | ICAI (source D) |
| PLC | Public company | [S] | ICAI (source D) |
| GOI | Government company | [S] | ICAI (source D) |
| FTC | Subsidiary of a foreign company | [S] | ICAI says “foreign”; source E gives the subsidiary meaning |
| NPL | Not-for-profit (Section 8) company | [S] | ICAI (source D) |
| OPC | Commonly indicates a one person company | [C] | Source E |
| SGC | Commonly indicates a state government company | [C] | Source E |
| FLC | FLC: Not decoded | [U] | Conflicting meanings (source F) |
| GAP | GAP: Not decoded | [U] | Descriptions differ (sources G, H) |
| GAT | GAT: Not decoded | [U] | Descriptions differ (sources G, H) |
| ULL | ULL: Not decoded | [U] | One source swaps ULL and ULT (source I) |
| ULT | ULT: Not decoded | [U] | One source swaps ULL and ULT (source I) |

`FLC`, `GAP`, `GAT`, `ULL` and `ULT` are never errors and never warnings. Any code not in this table: display `{code}: Not decoded`, keep the CIN structurally valid, and add warning `W02`.

ICAI is a statutory professional body, not MCA.

Sources:
- D: [ICAI study material](https://resource.cdn.icai.org/93467bos-aps5940-p2-ch2.pdf)
- E: [Vakilsearch guide](https://vakilsearch.com/learn/cin-number-meaning-format-india/)
- F: [Vakilsearch article, FLC](https://vakilsearch.com/article/cin-number/)
- G: [Zoop](https://www.zoop.one/blog/cin-corporate-identification-number-guide)
- H: [IncorpX](https://www.incorpx.io/blog/company-limited-by-guarantee-india)
- I: [Vakilsearch article, ULL/ULT](https://vakilsearch.com/article/cin-number-meaning-format-india/)

## 6. Result display

| Status | When | Badge | Show |
|---|---|---|---|
| Valid | Validation passes and no `W01`/`W02` | Green, “Format valid” | All fields |
| Valid with warning | Validation passes with `W01` or `W02` | Amber, “Format valid, check code” | All fields, raw code for the unlisted one, warning |
| Invalid | Any error | Red, “Invalid format” | Line number, input, all messages; no decoded fields |

“Not decoded”, “unconfirmed” and “Not encoded” are field labels, not statuses.

Warning texts:
- **W01:** State code “{v}” is not in our list. The number may still be genuine; check it against the source document.
- **W02:** Company type code “{v}” is not in our list. The number may still be genuine; check it against the source document.

Both warnings can apply to one line.

Display rules:
- Pair every badge colour with text.
- Wrap or shorten very long input lines so they cannot widen the page.
- With empty input, show “Paste at least one CIN or LLPIN, one per line.”
- Render user input as text, never as HTML.

## 7. Test cases

All inputs are fictional and unchecked against MCA. None is claimed to belong, or not belong, to a real entity. Tests assume the current year is **2026**, so make the current year injectable.

| # | Input | Expected |
|---|---|---|
| 1 | `U99999MH2020PTC999999` | Valid. Company, Unlisted, Maharashtra (Common), 2020, Private company |
| 2 | `  u99999dl2015plc999999  ` (two spaces each side) | Valid after trim and uppercase. Delhi, 2015, Public company |
| 3 | `L99999KA2001PLC999999` | Valid. Listed, Karnataka, 2001, Public company |
| 4 | `L99999MH2020PTC999999` | Valid. Listed, Private company, no pairing warning |
| 5 | `U99999GJ2026OPC999999` | Valid, current-year boundary. “Commonly indicates a one person company” |
| 6 | `U99999TN2010PTC999999` | Valid. “Tamil Nadu (unconfirmed)” |
| 7 | `U99999ZZ2020PTC999999` | Valid with warning W01. State “ZZ: Could not decode” |
| 8 | `U99999MH2020XYZ999999` | Valid with warning W02. “XYZ: Not decoded” |
| 9 | `U99999MH2020ULL999999` | Valid, no warning. “ULL: Not decoded” |
| 10 | `U99999MH0000PTC999999` | Invalid: E13 |
| 11 | `U99999MH2027PTC999999` | Invalid: E07 |
| 12 | `U99999MH2020PTC99999` | Invalid: E02, 20 characters |
| 13 | `U99999MH2020PTC9999990` | Invalid: E02, 22 characters |
| 14 | `X99999MH2020PTC999999` | Invalid: E03 |
| 15 | `U9999AMH2020PTC999999` | Invalid: E04 |
| 16 | `U99999M12020PTC999999` | Invalid: E05 |
| 17 | `U99999MH2O20PTC999999` (letter O in the year) | Invalid: E06 |
| 18 | `U99999-MH2020PTC999999` | Invalid: E01, “-” at position 7 |
| 19 | `AAA-9999` | Valid LLPIN. All other decoded fields “Not encoded in an LLPIN” |
| 20 | `aaa9999` | Valid LLPIN, shown as `AAA-9999` |
| 21 | `AAA 9999` | Invalid: E10 |
| 22 | `AA-9999` | Invalid: E11 |
| 23 | `AAA-999` | Invalid: E11 |
| 24 | `HELLO` | Invalid: E12 |
| 25 | `U99999MH2020PTC999999`, then two blank lines, then `AAA-9999` | Two results, labelled line 1 and line 4; blank lines ignored |

## 8. Limitations and website wording

Place this near the results, visible without a click:

> This tool checks the format of CINs and LLPINs and interprets their parts using commonly observed conventions. It does not search MCA records. A valid format does not mean the company or LLP exists, is active or matches any name. Confirm details on the MCA portal.

| Use | Do not use |
|---|---|
| Format valid | Verified, genuine, registered |
| The CIN indicates | The company is |
| Could not decode, Not decoded | Fake, wrong code |
| Check on MCA | Confirmed by MCA |

The [MCA portal](https://www.mca.gov.in) is where to confirm a record. Do not show a success tick that could read as official verification, or use MCA’s logo.

---

## Implementation amendment (not part of the original reference above)

- **Section 3.1, step 4 (ASCII-only uppercasing):** Instead of full Unicode uppercasing, the implementation uppercases only ASCII `a–z` (leaving non-ASCII characters such as U+017F `ſ` unchanged). Full Unicode case folding would silently turn `ſ` into `S`, disguising an unexpected character as a valid letter. Covered by automated tests in `src/__tests__/checker.test.js`.