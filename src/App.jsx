import { useMemo, useRef, useState } from 'react';
import { checkBatch } from './lib/checker.js';
import {
  DISCLAIMER_TEXT,
  EMPTY_INPUT_MESSAGE,
  MCA_PORTAL_URL,
} from './lib/messages.js';
import { prepareInput } from './lib/normalize.js';

const SAMPLE_INPUT = [
  'U99999MH2020PTC999999',
  '  u99999dl2015plc999999  ',
  'U99999TN2010PTC999999',
  'U99999ZZ2020PTC999999',
  'U99999MH2020ULL999999',
  'AAA-9999',
  'aaa9999',
  'U99999MH2O20PTC999999',
  'AAA 9999',
  'HELLO',
].join('\n');

function statusClassName(status) {
  if (status === 'valid') return 'badge badge-valid';
  if (status === 'valid_with_warning') return 'badge badge-warning';
  return 'badge badge-invalid';
}

function cardClassName(status) {
  if (status === 'valid') return 'result-card card-valid';
  if (status === 'valid_with_warning') return 'result-card card-warning';
  return 'result-card card-invalid';
}

function getFieldValue(fields, key) {
  const field = fields.find((item) => item.key === key);
  return field ? field.value : '';
}

function buildOneLineSummary(item) {
  if (item.entity === 'LLP') {
    return 'LLP · other details not encoded in an LLPIN';
  }
  if (item.entity === 'Company') {
    const companyType = getFieldValue(item.fields, 'companyType');
    const listingStatus = getFieldValue(item.fields, 'listingStatus');
    const state = getFieldValue(item.fields, 'state');
    const year = getFieldValue(item.fields, 'year');
    return `${companyType} · ${listingStatus} · ${state} · ${year}`;
  }
  return '';
}

function buildRowKey(item) {
  return `${item.lineNumber}-${item.input}`;
}

function ChevronIcon({ expanded }) {
  return (
    <svg
      className={expanded ? 'chevron chevron-expanded' : 'chevron'}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const [rawInput, setRawInput] = useState('');
  const [hasChecked, setHasChecked] = useState(false);
  const [lastCheckedInput, setLastCheckedInput] = useState('');
  const [output, setOutput] = useState(null);
  const [expandedKeys, setExpandedKeys] = useState(() => new Set());
  const resultsRef = useRef(null);

  const entryCount = useMemo(() => prepareInput(rawInput).length, [rawInput]);
  const entryCountLabel = entryCount === 1 ? '1 entry' : `${entryCount} entries`;
  const isDirty = hasChecked && rawInput !== lastCheckedInput;

  function scrollToResultsOnPhone() {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 899px)').matches &&
      resultsRef.current
    ) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function runCheck(text, { scrollOnPhone = false } = {}) {
    const nextOutput = checkBatch(text);
    setOutput(nextOutput);
    setHasChecked(true);
    setLastCheckedInput(text);

    if (nextOutput.results.length === 1 && nextOutput.results[0].fields.length > 0) {
      setExpandedKeys(new Set([buildRowKey(nextOutput.results[0])]));
    } else {
      setExpandedKeys(new Set());
    }

    if (scrollOnPhone) {
      requestAnimationFrame(scrollToResultsOnPhone);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    runCheck(rawInput, { scrollOnPhone: true });
  }

  function handleKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      runCheck(rawInput, { scrollOnPhone: true });
    }
  }

  function handleLoadSample() {
    setRawInput(SAMPLE_INPUT);
    runCheck(SAMPLE_INPUT);
  }

  function handleClear() {
    setRawInput('');
    setOutput(null);
    setHasChecked(false);
    setLastCheckedInput('');
    setExpandedKeys(new Set());
  }

  function toggleExpanded(rowKey) {
    setExpandedKeys((previous) => {
      const next = new Set(previous);
      if (next.has(rowKey)) {
        next.delete(rowKey);
      } else {
        next.add(rowKey);
      }
      return next;
    });
  }

  const summaryAnnouncement =
    output && !output.isEmpty
      ? `${output.summary.total} checked: ${output.summary.valid} format valid, ${output.summary.validWithWarning} check code, ${output.summary.invalid} invalid format.`
      : '';

  return (
    <div className="page">
      <header className="header">
        <h1>CIN &amp; LLPIN Format Checker</h1>
        <p className="subtitle">
          Paste CINs or LLPINs to see what each one means. Format check only.
        </p>
      </header>

      <main className="layout">
        <section className="panel" aria-label="Input">
          <form onSubmit={handleSubmit}>
            <label htmlFor="identifier-input" className="label">
              Paste CINs or LLPINs (one per line)
            </label>
            <textarea
              id="identifier-input"
              className="textarea"
              spellCheck={false}
              autoCapitalize="none"
              placeholder={'U99999MH2020PTC999999\nAAA-9999'}
              aria-describedby="input-meta"
              value={rawInput}
              onChange={(event) => setRawInput(event.target.value)}
              onKeyDown={handleKeyDown}
            />

            <div id="input-meta" className="input-meta">
              <span className="entry-count">{entryCountLabel}</span>
              <span className="shortcut-hint">Ctrl/Cmd + Enter to check</span>
            </div>

            {isDirty && (
              <p className="dirty-notice" role="status">
                Input changed. Check again to update results.
              </p>
            )}

            <div className="actions">
              <button type="submit" className="btn btn-primary">
                Check formats
              </button>
              <button type="button" className="btn" onClick={handleClear}>
                Clear
              </button>
              <div className="sample-group">
                <button
                  type="button"
                  className="btn"
                  onClick={handleLoadSample}
                >
                  Load sample
                </button>
                <span className="sample-note">Sample values are fictional.</span>
              </div>
            </div>
          </form>
        </section>

        <section
          ref={resultsRef}
          className="results-section"
          aria-label="Results"
        >
          <aside className="disclaimer" aria-label="Limitations">
            <p>
              {DISCLAIMER_TEXT}{' '}
              <a
                href={MCA_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit MCA portal
              </a>
            </p>
          </aside>

          {!hasChecked && (
            <p className="empty-state">{EMPTY_INPUT_MESSAGE}</p>
          )}

          {hasChecked && output?.isEmpty && (
            <p className="empty-state" role="status">
              {EMPTY_INPUT_MESSAGE}
            </p>
          )}

          {hasChecked && output && !output.isEmpty && (
            <>
              <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                {summaryAnnouncement}
              </p>

              <div className="summary-strip" aria-label="Summary counts">
                <div className="summary-cell">
                  <span className="summary-value">{output.summary.total}</span>
                  <span className="summary-label">Total</span>
                </div>
                <div className="summary-cell">
                  <span className="summary-value summary-valid">
                    {output.summary.valid}
                  </span>
                  <span className="summary-label">Format valid</span>
                </div>
                <div className="summary-cell">
                  <span className="summary-value summary-warning">
                    {output.summary.validWithWarning}
                  </span>
                  <span className="summary-label">Check code</span>
                </div>
                <div className="summary-cell">
                  <span className="summary-value summary-invalid">
                    {output.summary.invalid}
                  </span>
                  <span className="summary-label">Invalid format</span>
                </div>
              </div>

              <div className="result-list">
                {output.results.map((item) => {
                  const rowKey = buildRowKey(item);
                  const hasDetails = item.fields.length > 0;
                  const isExpanded = hasDetails && expandedKeys.has(rowKey);
                  const summaryText = buildOneLineSummary(item);
                  const panelId = `details-${item.lineNumber}`;

                  return (
                    <article key={rowKey} className={cardClassName(item.status)}>
                      {hasDetails ? (
                        <button
                          type="button"
                          className="result-row result-row-button"
                          aria-expanded={isExpanded}
                          aria-controls={panelId}
                          onClick={() => toggleExpanded(rowKey)}
                        >
                          <div className="result-row-main">
                            <div className="result-row-top">
                              <div className="result-title-group">
                                <span className="line-number">
                                  Line {item.lineNumber}
                                </span>
                                <code className="identifier">
                                  {item.displayValue}
                                </code>
                              </div>
                              <span className={statusClassName(item.status)}>
                                {item.badge}
                              </span>
                            </div>
                            {summaryText && (
                              <span className="result-summary">
                                {summaryText}
                              </span>
                            )}
                          </div>
                          <ChevronIcon expanded={isExpanded} />
                        </button>
                      ) : (
                        <div className="result-row">
                          <div className="result-row-main">
                            <div className="result-row-top">
                              <div className="result-title-group">
                                <span className="line-number">
                                  Line {item.lineNumber}
                                </span>
                                <code className="identifier">
                                  {item.displayValue}
                                </code>
                              </div>
                              <span className={statusClassName(item.status)}>
                                {item.badge}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {item.errors.length > 0 && (
                        <ul className="message-list error-list">
                          {item.errors.map((err) => (
                            <li key={`${err.code}-${err.message}`}>
                              <span className="code-tag">{err.code}</span>{' '}
                              <span>{err.message}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {item.warnings.length > 0 && (
                        <ul className="message-list warning-list">
                          {item.warnings.map((warn) => (
                            <li key={`${warn.code}-${warn.message}`}>
                              <span className="code-tag">{warn.code}</span>{' '}
                              <span>{warn.message}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {hasDetails && isExpanded && (
                        <div id={panelId} className="result-details">
                          <dl className="fields-grid">
                            {item.fields.map((field) => (
                              <div key={field.key} className="field">
                                <dt>{field.label}</dt>
                                <dd
                                  className={[
                                    field.muted ? 'muted' : '',
                                    field.monospace ? 'mono' : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' ')}
                                >
                                  {field.value}
                                  {field.note && (
                                    <span className="field-note">
                                      {field.note}
                                    </span>
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>

                          {item.note && <p className="cin-note">{item.note}</p>}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
