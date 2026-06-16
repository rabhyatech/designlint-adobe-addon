import React from 'react';

const SEVERITY_CLASS = {
  Critical: 'issue-card--critical',
  High: 'issue-card--high',
  Medium: 'issue-card--medium',
  Low: 'issue-card--low',
};

export function IssueList({ issues }) {
  if (!issues || issues.length === 0) {
    return (
      <section className="panel issue-list" aria-labelledby="issues-title">
        <div className="panel__header">
          <h2 id="issues-title" className="panel__title">
            Detected Issues
          </h2>
        </div>
        <div className="issue-list__empty">
          <span className="issue-list__empty-icon" aria-hidden="true">✓</span>
          <p>No design issues detected. Your design meets quality standards.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel issue-list" aria-labelledby="issues-title">
      <div className="panel__header">
        <h2 id="issues-title" className="panel__title">
          Detected Issues
        </h2>
        <p className="panel__description">
          {issues.length} issue{issues.length !== 1 ? 's' : ''} found during audit
        </p>
      </div>

      <ul className="issue-list__items">
        {issues.map((issue) => (
          <li
            key={issue.id}
            className={`issue-card ${SEVERITY_CLASS[issue.severity] || ''}`}
          >
            <div className="issue-card__header">
              <span className="issue-card__type">{issue.type}</span>
              <span className={`issue-card__severity issue-card__severity--${issue.severity.toLowerCase()}`}>
                {issue.severity}
              </span>
            </div>
            <p className="issue-card__description">{issue.description}</p>
            <div className="issue-card__recommendation">
              <span className="issue-card__rec-label">Recommendation</span>
              <p>{issue.recommendation}</p>
            </div>
            <span className="issue-card__category">{issue.category}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
