import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getInitials } from '@akademi/shared/prefs';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from './Icons.jsx';
import { ThemeToggleButton } from './PublicLayout.jsx';

const PORTAL_NAV = [
  { key: 'dashboard', label: 'Beranda', short: 'Beranda', to: '/dashboard', icon: 'home' },
  { key: 'kelas-saya', label: 'Kelas Saya', short: 'Kelas', to: '/kelas-saya', icon: 'book-open' },
  { key: 'ibarat', label: 'Pencari Ibaroh', short: 'Ibaroh', to: '/ibarat', icon: 'search' },
  { key: 'pustaka', label: 'Pustaka', short: 'Pustaka', to: '/pustaka', icon: 'bookmark' },
  { key: 'profil', label: 'Profil & Pengaturan', short: 'Profil', to: '/profil', icon: 'user' }
];

export function PortalLayout({ activeTab = 'dashboard', pageTitle = 'Dasbor Belajar', topbarActions = null, children }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.body.classList.add('is-app-shell');
    return () => document.body.classList.remove('is-app-shell');
  }, []);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setSidebarOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const userName = user?.name || 'Peserta Akademi';
  const userRoleLabel = user?.role === 'admin' ? 'Administrator' : 'Peserta Aktif';

  const handleLogout = async () => {
    await logout();
    showToast('Anda telah keluar dari akun.', 'info');
    navigate('/');
  };

  return (
    <div className="app-layout">
      <div
        className={`app-sidebar-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`app-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Navigasi Dasbor Belajar">
        <Link className="app-sidebar__brand" to="/">
          <img src="/shared/logo-akademi-mark.png" alt="Akademi Taufiqul Mubtadiin" />
          <span className="app-sidebar__brand-text">
            <strong>Akademi TM</strong>
            <small>Dasbor Belajar</small>
          </span>
        </Link>

        <div className="app-nav-group">
          <div className="app-nav-label">Menu Belajar</div>
          {PORTAL_NAV.map(item => (
            <Link
              key={item.key}
              className={`app-nav-item ${activeTab === item.key ? 'is-active' : ''}`}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon name={item.icon} size={16} />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        <div className="app-nav-group">
          <div className="app-nav-label">Eksplorasi</div>
          <Link className="app-nav-item" to="/katalog" onClick={() => setSidebarOpen(false)}>
            <Icon name="layers" size={16} />
            <span>Katalog Kelas</span>
          </Link>
          <Link className="app-nav-item" to="/belajar" onClick={() => setSidebarOpen(false)}>
            <Icon name="play-circle" size={16} />
            <span>Ruang Belajar</span>
          </Link>
          {user?.role === 'admin' && (
            <Link className="app-nav-item" to="/admin" onClick={() => setSidebarOpen(false)}>
              <Icon name="shield" size={16} />
              <span>Panel Pengelola</span>
            </Link>
          )}
        </div>

        <div className="app-sidebar__footer">
          <Link className="app-user-card" to="/profil" onClick={() => setSidebarOpen(false)}>
            <span className="app-avatar">{getInitials(userName)}</span>
            <span className="app-user-meta">
              <strong>{userName}</strong>
              <small>{userRoleLabel}</small>
            </span>
          </Link>
          <div style={{ display: 'flex', gap: 8 }}>
            {user ? (
              <button type="button" className="f-btn f-btn--secondary f-btn--sm" style={{ flex: 1 }} onClick={handleLogout}>
                <Icon name="log-out" size={14} />
                <span>Keluar</span>
              </button>
            ) : (
              <Link className="f-btn f-btn--primary f-btn--sm" style={{ flex: 1 }} to="/masuk">
                Masuk Akun
              </Link>
            )}
          </div>
        </div>
      </aside>

      <div className="app-main">
        <div id="atm-santri-topbar">
          <header className="app-topbar">
            <div className="app-topbar__left">
              <button
                type="button"
                className="f-icon-btn app-menu-btn"
                onClick={() => setSidebarOpen(o => !o)}
                aria-label="Buka sidebar"
              >
                <Icon name="menu" size={18} />
              </button>
              <span className="app-topbar__title">{pageTitle}</span>
            </div>
            <div className="app-topbar__right">
              {topbarActions}
              <Link className="f-btn f-btn--ghost f-btn--sm" to="/">Beranda Web</Link>
              <ThemeToggleButton />
            </div>
          </header>
        </div>

        <main className="app-content" style={{ display: 'grid', gap: 22 }}>
          {children}
        </main>
      </div>

      <nav className="santri-bottom-nav" aria-label="Navigasi Bawah">
        {PORTAL_NAV.map(item => (
          <Link key={item.key} className={activeTab === item.key ? 'is-active' : ''} to={item.to}>
            <Icon name={item.icon} size={18} />
            <span>{item.short}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
