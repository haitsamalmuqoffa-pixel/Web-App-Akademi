import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ACADEMY_META } from '@akademi/shared/data';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Icon } from './Icons.jsx';

const NAV_ITEMS = [
  { key: 'home', label: 'Beranda', to: '/' },
  { key: 'katalog', label: 'Kelas Rekaman', to: '/katalog' },
  { key: 'terbaru', label: 'Kelas Terbaru', to: '/detail-kelas?slug=khataman-risalah-jamiah' },
  { key: 'ibarat', label: 'Pencari Ibaroh', to: '/ibarat' }
];

export function Wordmark({ large = false, className = '' }) {
  return (
    <Link
      className={`atm-wordmark ${large ? 'atm-wordmark--lg' : ''} ${className}`.trim()}
      to="/"
      aria-label="Akademi Taufiqul Mubtadiin — Beranda"
    >
      <span className="atm-wordmark__main">Akademi</span>
      <span className="atm-wordmark__accent">Taufiqul Mubtadiin</span>
    </Link>
  );
}

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className="f-icon-btn"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      title={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
    </button>
  );
}

export function PublicFooter() {
  return (
    <footer className="atm-footer">
      <div className="f-wrap atm-footer__inner">
        <div className="atm-footer__brand-col">
          <Wordmark large className="atm-footer__brand" />
          <span className="atm-footer__copy">&copy; 2025–2026 · {ACADEMY_META.motto}</span>
        </div>
        <div className="atm-footer__links">
          <Link to="/katalog">Kurikulum</Link>
          <Link to="/ibarat">Pencari Ibaroh</Link>
          <Link to="/privacy">Kebijakan Privasi</Link>
          <Link to="/terms">Ketentuan</Link>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ activeNav, children }) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const headerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = e => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0);
    };

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClickOutside);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClickOutside);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const authDest = user?.role === 'admin' ? '/admin' : '/dashboard';
  const authLabel = user?.role === 'admin' ? 'Panel Admin' : 'Dasbor Belajar';

  return (
    <div className="atm-public-shell">
      <div id="atm-public-header" ref={headerRef}>
        <div
          className="scroll-progress"
          aria-hidden="true"
          style={{ transform: `scaleX(${scrollPct})` }}
        />
        <header className="f-nav">
          <div className="f-wrap f-nav__inner">
            <Wordmark className="f-brand" />
            <nav className="f-nav__links" aria-label="Navigasi Utama">
              {NAV_ITEMS.map(item => (
                <Link
                  key={item.key}
                  className={`f-nav__link ${activeNav === item.key ? 'is-active' : ''}`}
                  to={item.to}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="f-nav__actions">
              <ThemeToggleButton />
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {user ? (
                  <Link className="f-btn f-btn--secondary f-btn--sm" to={authDest}>
                    <Icon name={user.role === 'admin' ? 'shield' : 'layout-dashboard'} size={14} />
                    <span>{authLabel}</span>
                  </Link>
                ) : (
                  <>
                    <Link className="f-btn f-btn--secondary f-btn--sm" to="/masuk">Masuk</Link>
                    <Link className="f-btn f-btn--primary f-btn--sm" to="/daftar">Daftar</Link>
                  </>
                )}
              </div>
              <button
                type="button"
                className="f-icon-btn pub-menu-toggle"
                onClick={e => { e.stopPropagation(); setMenuOpen(o => !o); }}
                aria-expanded={menuOpen}
                aria-label="Buka menu navigasi"
              >
                <Icon name={menuOpen ? 'x' : 'menu'} size={18} />
              </button>
            </div>
          </div>
        </header>

        <nav className={`pub-mobile-menu ${menuOpen ? 'is-open' : ''}`} aria-label="Menu Mobile">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.key}
              className={activeNav === item.key ? 'is-active' : ''}
              to={item.to}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div style={{ display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid var(--hairline)' }}>
            {user ? (
              <Link className="f-btn f-btn--primary f-btn--sm" style={{ flex: 1 }} to={authDest}>
                {authLabel} ({user.name})
              </Link>
            ) : (
              <>
                <Link className="f-btn f-btn--secondary f-btn--sm" style={{ flex: 1 }} to="/masuk">Masuk</Link>
                <Link className="f-btn f-btn--primary f-btn--sm" style={{ flex: 1 }} to="/daftar">Daftar</Link>
              </>
            )}
          </div>
        </nav>
      </div>

      <div style={{ flex: 1 }}>{children}</div>

      <PublicFooter />
    </div>
  );
}
