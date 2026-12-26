# FileSure CIN & LLPIN Format Checker

A client-side batch checker for Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). Built with React, Vite, plain CSS, and Vitest against the specification in [docs/REFERENCE.md](docs/REFERENCE.md).

> **Important limitation:** This tool checks format rules and interprets segments using commonly observed conventions. It does **not** query MCA records. A valid format does not mean an entity exists, is active, or matches any name. Confirm details on the [MCA portal](https://www.mca.gov.in).

## Project structure

```text
src/
├── App.jsx                   # Batch input, summary counts, disclaimer, results
├── main.jsx                  # React entry point
├── styles/
│   └── app.css               # Plain responsive CSS (360px mobile to desktop)
├── lib/
│   ├── normalize.js          # Line split, zero-width strip, trim, ASCII-only uppercase
│   ├── messages.js           # Exact error (E01–E13), warning (W01–W02), badge, and note strings
│   ├── validator.js          # Format classification and CIN segment checks (no map imports)
│   ├── decoder.js            # Segment decoding after validation passes
│   ├── checker.js            # Orchestrator: normalize -> validate -> decode
│   └── data/
│       ├── stateCodes.js     # 35 state code mappings (11 Common, 24 Unconfirmed)
│       └── companyTypes.js   # 12 company type code mappings
└── __tests__/
    └── checker.test.js       # All 25 spec cases + ASCII-only "ſ" test + edge cases
docs/
└── REFERENCE.md              # Original developer reference + Section 3.1 amendment note
```

## Setup

Requires Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Running tests

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

All 25 reference test cases run with an injected `currentYear: 2026` and assert exact error/warning messages verbatim, decoded fields, notes, and original line numbers. The suite also verifies the deliberate Section 3.1 amendment (ASCII-only `a–z` uppercasing so `ſ` is not folded to `S`).

## Production build

```bash
npm run build
npm run preview
```

## Deploying to Vercel

1. Sign in to Vercel if you haven't already:
   ```bash
   npx vercel login
   ```
2. From the project root, deploy:
   ```bash
   npx vercel
   ```
3. For a production deployment:
   ```bash
   npx vercel --prod
   ```

Vite outputs static files to `dist/`, which Vercel detects automatically.
