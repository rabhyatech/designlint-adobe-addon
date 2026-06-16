import React from 'react';

export function Header() {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="6" fill="currentColor" />
            <path
              d="M8 22V10h4.2c2.4 0 3.9 1.3 3.9 3.2 0 1.4-.7 2.4-1.9 2.9L17 22h-2.4l-2.1-5.4H10.2V22H8zm2.2-7.2h1.8c1.2 0 1.9-.6 1.9-1.6 0-1-.7-1.6-1.9-1.6h-1.8v3.2zM18.5 22V10h2.2v12h-2.2z"
              fill="#fff"
            />
          </svg>
        </div>
        <div>
          <h1 className="header__title">DesignLint</h1>
          <p className="header__subtitle">Design Quality Checker for Adobe Express</p>
        </div>
      </div>
      <div className="header__badge">Express Add-on</div>
    </header>
  );
}
