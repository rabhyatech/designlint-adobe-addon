import React from 'react';

function ScoreRing({ score, size = 140, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s) => {
    if (s >= 90) return '#2ecc71';
    if (s >= 75) return '#1473e6';
    if (s >= 50) return '#f5a623';
    return '#e34850';
  };

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="score-ring__bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          className="score-ring__progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          stroke={getColor(score)}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring__label">
        <span className="score-ring__value">{score}</span>
        <span className="score-ring__unit">/ 100</span>
      </div>
    </div>
  );
}

function CategoryBar({ label, score }) {
  const getColor = (s) => {
    if (s >= 90) return '#2ecc71';
    if (s >= 75) return '#1473e6';
    if (s >= 50) return '#f5a623';
    return '#e34850';
  };

  return (
    <div className="category-bar">
      <div className="category-bar__header">
        <span className="category-bar__label">{label}</span>
        <span className="category-bar__score">{score}</span>
      </div>
      <div className="category-bar__track">
        <div
          className="category-bar__fill"
          style={{ width: `${score}%`, backgroundColor: getColor(score) }}
        />
      </div>
    </div>
  );
}

const SEVERITY_COLORS = {
  Critical: '#e34850',
  High: '#f5a623',
  Medium: '#1473e6',
  Low: '#6e6e6e',
};

export function Dashboard({ report }) {
  if (!report) {
    return (
      <section className="panel dashboard dashboard--empty" aria-labelledby="dashboard-title">
        <div className="dashboard__placeholder">
          <div className="dashboard__placeholder-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="4" y="8" width="40" height="32" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M14 20h20M14 28h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <h2 id="dashboard-title" className="dashboard__placeholder-title">
            Design Health Dashboard
          </h2>
          <p className="dashboard__placeholder-text">
            Upload a design to begin analysis, select a design type, and click &ldquo;Run Design Audit&rdquo;.
          </p>
        </div>
      </section>
    );
  }

  const {
    overallScore,
    qualityStatus,
    issueCount,
    severityBreakdown,
    categoryScores,
    analysisSummary,
    designTypeLabel,
    imageDimensions,
    previewUrl,
    fileName,
  } = report;

  return (
    <section className="panel dashboard" aria-labelledby="dashboard-title">
      <div className="panel__header">
        <h2 id="dashboard-title" className="panel__title">
          Design Health Dashboard
        </h2>
        <p className="panel__description">Visual audit summary and category breakdown</p>
      </div>

      {(previewUrl || analysisSummary) && (
        <div className="dashboard__audit-header">
          {previewUrl && (
            <div className="dashboard__thumb">
              <img src={previewUrl} alt={`Audited design: ${fileName}`} />
            </div>
          )}
          <div className="dashboard__audit-meta">
            {fileName && <span className="dashboard__file-name">{fileName}</span>}
            {designTypeLabel && (
              <span className="dashboard__design-type">{designTypeLabel}</span>
            )}
            {imageDimensions && (
              <span className="dashboard__dimensions">
                {imageDimensions.width}×{imageDimensions.height}px
              </span>
            )}
          </div>
        </div>
      )}

      <div className="dashboard__overview">
        <div className="dashboard__score-section">
          <ScoreRing score={overallScore} />
          <div className="dashboard__score-meta">
            <span
              className="quality-badge"
              style={{ '--badge-color': qualityStatus.color }}
            >
              {qualityStatus.label}
            </span>
            <p className="dashboard__score-label">Overall Design Health</p>
          </div>
        </div>

        <div className="dashboard__stats">
          <div className="stat-card">
            <span className="stat-card__value">{issueCount}</span>
            <span className="stat-card__label">Issues Found</span>
          </div>
          <div className="stat-card stat-card--severity">
            <span className="stat-card__label">Severity Breakdown</span>
            <div className="severity-breakdown">
              {Object.entries(severityBreakdown).map(([severity, count]) => (
                <div key={severity} className="severity-item">
                  <span
                    className="severity-item__dot"
                    style={{ backgroundColor: SEVERITY_COLORS[severity] }}
                  />
                  <span className="severity-item__label">{severity}</span>
                  <span className="severity-item__count">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {analysisSummary && (
        <div className="dashboard__summary">
          <h3 className="dashboard__section-title">Visual Audit Summary</h3>
          <p className="dashboard__summary-text">{analysisSummary}</p>
        </div>
      )}

      <div className="dashboard__categories">
        <h3 className="dashboard__section-title">Category Scores</h3>
        <div className="dashboard__category-list">
          <CategoryBar label="Accessibility" score={categoryScores.accessibility} />
          <CategoryBar label="Alignment" score={categoryScores.alignment} />
          <CategoryBar label="Spacing" score={categoryScores.spacing} />
          <CategoryBar label="Hierarchy" score={categoryScores.hierarchy} />
          <CategoryBar label="Readability" score={categoryScores.readability} />
        </div>
      </div>
    </section>
  );
}
