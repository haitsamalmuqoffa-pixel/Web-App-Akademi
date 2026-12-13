import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icons.jsx';
import { PublicFooter, ThemeToggleButton } from './PublicLayout.jsx';

export function AuthLayout({
  backTo = '/',
  backLabel = 'Kembali ke Beranda',
  rightActionTo = null,
  rightActionLabel = null,
  children
}) {
  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Link className="f-btn f-btn--ghost f-btn--sm" to={backTo}>
          <Icon name="arrow-left" size={15} />
          <span>{backLabel}</span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ThemeToggleButton />
          {rightActionTo && rightActionLabel && (
            <Link className="f-btn f-btn--secondary f-btn--sm" to={rightActionTo}>
              {rightActionLabel}
            </Link>
          )}
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-card-wrap">
          <div className="v-frame">
            <div className="v-frame__inner auth-card">
              {children}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
