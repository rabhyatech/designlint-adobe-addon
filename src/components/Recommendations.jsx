import React from 'react';

export function Recommendations({ recommendations }) {
  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <section className="panel recommendations" aria-labelledby="recommendations-title">
      <div className="panel__header">
        <h2 id="recommendations-title" className="panel__title">
          Recommendations
        </h2>
        <p className="panel__description">
          Actionable steps to improve your design quality
        </p>
      </div>

      <ol className="recommendations__list">
        {recommendations.map((rec, index) => (
          <li key={rec.id} className="recommendation-item">
            <span className="recommendation-item__number">{index + 1}</span>
            <div className="recommendation-item__content">
              <p className="recommendation-item__text">{rec.text}</p>
              <div className="recommendation-item__meta">
                <span className={`recommendation-item__priority recommendation-item__priority--${rec.priority.toLowerCase()}`}>
                  {rec.priority}
                </span>
                <span className="recommendation-item__category">{rec.category}</span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
