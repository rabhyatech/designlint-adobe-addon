import React from 'react';
import { BEST_FOR } from '../engine/auditEngine';

export function BestFor() {
  return (
    <section className="panel best-for" aria-labelledby="best-for-title">
      <div className="panel__header">
        <h2 id="best-for-title" className="panel__title">
          Best For
        </h2>
        <p className="panel__description">
          DesignLint helps creators quality-check these design types
        </p>
      </div>

      <ul className="best-for__list">
        {BEST_FOR.map((item) => (
          <li key={item} className="best-for__item">
            <span className="best-for__check" aria-hidden="true">✓</span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
