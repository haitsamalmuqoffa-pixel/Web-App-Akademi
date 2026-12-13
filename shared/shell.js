/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Unified App Shell, Navigation & Preferences
   Shared across Public Pages, Portal Santri (5 Pages), Auth & Supporting Pages.
   Preserves Dual Dark/Light Mode, Motion Engine, and Obsidian-Gold Design System.
   ========================================================================== */

import { api, escapeHtml } from './api.js';
import { iconSvg, hydrateIcons } from './icons.js';
import { ACADEMY_META } from './data.js';
import { applyTheme, getTheme } from './theme.js';

const PREFS_KEY = 'atm_study_prefs_v1';

export const DEFAULT_STUDY_PREFS = {
  showHarakat: true,
  waReminders: true,
  arabicSize: 'medium', // 'small' | 'medium' | 'large'
  kitabPaper: false
};

export function getStudyPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_STUDY_PREFS };
    return { ...DEFAULT_STUDY_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STUDY_PREFS };
  }
}

export function saveStudyPrefs(patch) {
  const next = { ...getStudyPrefs(), ...patch };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('atm:prefs-changed', { detail: next }));
  return next;
}

export function arabicSizeToPx(size) {
  if (size === 'small') return 20;
  if (size === 'large') return 29;
  return 24;
}

export function getInitials(name = 'Peserta') {
  return String(name || 'S')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('') || 'ST';
}

/* Toast Notification Stack */
export function showToast(message, type = 'info') {
  let stack = document.getElementById('atm-toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'atm-toast-stack';
    stack.className = 'atm-toast-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = `atm-toast atm-toast--${type}`;
  const ico = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'sparkles';
  const color = type === 'success'
    ? 'var(--status-success)'
    : type === 'error'
      ? 'var(--status-danger)'
      : 'var(--brand-gold)';
  el.innerHTML = `<span style="color:${color};display:inline-flex">${iconSvg(ico, 17)}</span><span>${escapeHtml(message)}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translate3d(0, 8px, 0)';
    el.style.transition = 'opacity 180ms ease, transform 180ms ease';
    setTimeout(() => el.remove(), 200);
  }, 3400);
}

/* Fetch current user session cleanly */
export async function fetchCurrentUser() {
  const res = await api.me();
  if (res.ok && res.data?.authenticated && res.data.user) {
    return res.data.user;
  }
  return null;
}

/* Public Top Navigation (Stitch Hierarchy × Akademi Obsidian-Gold Brand) */
export async function mountPublicHeader(targetOrOpts = {}) {
  const opts = typeof targetOrOpts === 'string' ? { activeNav: targetOrOpts } : targetOrOpts;
  const active = opts.activeNav || '';
  const mountEl = opts.mountEl || document.getElementById('atm-public-header');
  if (!mountEl) return null;

  const navItems = [
    { key: 'home', label: 'Beranda', href: 'index.html' },
    { key: 'katalog', label: 'Kelas Rekaman', href: 'katalog.html' },
    { key: 'terbaru', label: 'Kelas Terbaru', href: 'detail-kelas.html?slug=khataman-risalah-jamiah' },
    { key: 'ibarat', label: 'Pencari Ibaroh', href: 'ibarat.html' }
  ];

  mountEl.innerHTML = `
    <div class="scroll-progress" aria-hidden="true"></div>
    <header class="f-nav" data-nav-enter>
      <div class="f-wrap f-nav__inner">
        <a class="f-brand atm-wordmark" href="index.html" aria-label="Akademi Taufiqul Mubtadiin — Beranda">
          <span class="atm-wordmark__main">Akademi</span>
          <span class="atm-wordmark__accent">Taufiqul Mubtadiin</span>
        </a>
        <nav class="f-nav__links" aria-label="Navigasi Utama">
          ${navItems.map(item => `
            <a class="f-nav__link ${active === item.key ? 'is-active' : ''}" href="${item.href}">${item.label}</a>
          `).join('')}
        </nav>
        <div class="f-nav__actions">
          <button type="button" class="f-icon-btn" data-theme-toggle aria-label="Ganti tema"></button>
          <div id="atm-nav-auth" style="display:inline-flex;align-items:center;gap:8px">
            <a class="f-btn f-btn--secondary f-btn--sm" href="masuk.html">Masuk</a>
            <a class="f-btn f-btn--primary f-btn--sm" href="daftar.html">Daftar</a>
          </div>
          <button type="button" class="f-icon-btn pub-menu-toggle" id="atm-pub-menu-btn" aria-label="Buka menu navigasi">
            ${iconSvg('menu', 18)}
          </button>
        </div>
      </div>
    </header>
    <nav class="pub-mobile-menu" id="atm-pub-mobile-menu" aria-label="Menu Mobile">
      ${navItems.map(item => `
        <a class="${active === item.key ? 'is-active' : ''}" href="${item.href}">${item.label}</a>
      `).join('')}
      <div style="display:flex;gap:8px;padding-top:8px;border-top:1px solid var(--hairline)" id="atm-mobile-auth">
        <a class="f-btn f-btn--secondary f-btn--sm" style="flex:1" href="masuk.html">Masuk</a>
        <a class="f-btn f-btn--primary f-btn--sm" style="flex:1" href="daftar.html">Daftar</a>
      </div>
    </nav>
  `;

  applyTheme(getTheme());

  const menuBtn = document.getElementById('atm-pub-menu-btn');
  const mobileMenu = document.getElementById('atm-pub-mobile-menu');
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.addEventListener('click', e => {
      e.stopPropagation();
      const open = mobileMenu.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.addEventListener('click', e => {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', e => {
      if (mobileMenu.classList.contains('is-open') && !mountEl.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && mobileMenu.classList.contains('is-open')) closeMenu();
    }, { passive: true });
  }

  // Hydrate auth state live without blocking paint
  const user = await fetchCurrentUser();
  if (user) {
    const dest = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
    const label = user.role === 'admin' ? 'Panel Admin' : 'Dasbor Belajar';
    const authBox = document.getElementById('atm-nav-auth');
    if (authBox) {
      authBox.innerHTML = `
        <a class="f-btn f-btn--secondary f-btn--sm" href="${dest}">
          ${iconSvg(user.role === 'admin' ? 'shield' : 'layout-dashboard', 14)}
          <span>${label}</span>
        </a>
      `;
    }
    const mobileAuth = document.getElementById('atm-mobile-auth');
    if (mobileAuth) {
      mobileAuth.innerHTML = `
        <a class="f-btn f-btn--primary f-btn--sm" style="flex:1" href="${dest}">${label} (${escapeHtml(user.name)})</a>
      `;
    }
  }
  return user;
}

/* Public Compact Footer */
export function mountPublicFooter(mountEl = document.getElementById('atm-public-footer')) {
  if (!mountEl) return;
  mountEl.innerHTML = `
    <footer class="atm-footer">
      <div class="f-wrap atm-footer__inner">
        <div class="atm-footer__brand-col">
          <a class="atm-footer__brand atm-wordmark atm-wordmark--lg" href="index.html" aria-label="Akademi Taufiqul Mubtadiin — Beranda">
            <span class="atm-wordmark__main">Akademi</span>
            <span class="atm-wordmark__accent">Taufiqul Mubtadiin</span>
          </a>
          <span class="atm-footer__copy">&copy; 2025–2026 · ${escapeHtml(ACADEMY_META.motto)}</span>
        </div>
        <div class="atm-footer__links">
          <a href="katalog.html">Kurikulum</a>
          <a href="ibarat.html">Pencari Ibaroh</a>
          <a href="privacy.html">Kebijakan Privasi</a>
          <a href="terms.html">Ketentuan</a>
        </div>
      </div>
    </footer>
  `;
}

/* Portal Santri Sidebar + Mobile Bottom Nav (Fixed Overlap-Free 248px Grid) */
export function mountSantriShell({
  activeTab = 'dashboard',
  pageTitle = 'Beranda Belajar',
  user = null,
  topbarActionsHtml = ''
} = {}) {
  const sidebarMount = document.getElementById('atm-santri-sidebar');
  const topbarMount = document.getElementById('atm-santri-topbar');
  const bottomMount = document.getElementById('atm-santri-bottom-nav');

  const navLinks = [
    { key: 'dashboard', label: 'Beranda', short: 'Beranda', href: 'dashboard.html', icon: 'home' },
    { key: 'kelas-saya', label: 'Kelas Saya', short: 'Kelas', href: 'kelas-saya.html', icon: 'book-open' },
    { key: 'ibarat', label: 'Pencari Ibaroh', short: 'Ibaroh', href: 'ibarat.html', icon: 'search' },
    { key: 'pustaka', label: 'Pustaka', short: 'Pustaka', href: 'pustaka.html', icon: 'bookmark' },
    { key: 'profil', label: 'Profil & Pengaturan', short: 'Profil', href: 'profil.html', icon: 'user' }
  ];

  const userName = user?.name || 'Peserta Akademi';
  const userRoleLabel = user?.role === 'admin' ? 'Administrator' : 'Peserta Aktif';
  const initials = getInitials(userName);

  if (sidebarMount) {
    sidebarMount.innerHTML = `
      <div class="app-sidebar-backdrop" id="atm-sidebar-backdrop"></div>
      <aside class="app-sidebar" id="atm-sidebar" aria-label="Navigasi Dasbor Belajar">
        <a class="app-sidebar__brand" href="index.html">
          <img src="shared/logo-akademi-mark.png" alt="Akademi Taufiqul Mubtadiin">
          <span class="app-sidebar__brand-text">
            <strong>Akademi TM</strong>
            <small>Dasbor Belajar</small>
          </span>
        </a>

        <div class="app-nav-group">
          <div class="app-nav-label">Menu Belajar</div>
          ${navLinks.map(item => `
            <a class="app-nav-item ${activeTab === item.key ? 'is-active' : ''}" href="${item.href}">
              ${iconSvg(item.icon, 16)}
              <span>${item.label}</span>
            </a>
          `).join('')}
        </div>

        <div class="app-nav-group">
          <div class="app-nav-label">Eksplorasi</div>
          <a class="app-nav-item" href="katalog.html">
            ${iconSvg('layers', 16)}
            <span>Katalog Kelas</span>
          </a>
          <a class="app-nav-item" href="belajar.html">
            ${iconSvg('play-circle', 16)}
            <span>Ruang Belajar</span>
          </a>
          ${user?.role === 'admin' ? `
            <a class="app-nav-item" href="admin.html">
              ${iconSvg('shield', 16)}
              <span>Panel Pengelola</span>
            </a>
          ` : ''}
        </div>

        <div class="app-sidebar__footer">
          <a class="app-user-card" href="profil.html">
            <span class="app-avatar">${escapeHtml(initials)}</span>
            <span class="app-user-meta">
              <strong>${escapeHtml(userName)}</strong>
              <small>${escapeHtml(userRoleLabel)}</small>
            </span>
          </a>
          <div style="display:flex;gap:8px">
            ${user
              ? `<button type="button" class="f-btn f-btn--secondary f-btn--sm" style="flex:1" id="atm-logout-btn">${iconSvg('log-out', 14)}<span>Keluar</span></button>`
              : `<a class="f-btn f-btn--primary f-btn--sm" style="flex:1" href="masuk.html">Masuk Akun</a>`
            }
          </div>
        </div>
      </aside>
    `;
  }

  if (topbarMount) {
    topbarMount.innerHTML = `
      <header class="app-topbar">
        <div class="app-topbar__left">
          <button type="button" class="f-icon-btn app-menu-btn" id="atm-sidebar-toggle" aria-label="Buka sidebar">
            ${iconSvg('menu', 18)}
          </button>
          <span class="app-topbar__title">${escapeHtml(pageTitle)}</span>
        </div>
        <div class="app-topbar__right">
          ${topbarActionsHtml}
          <a class="f-btn f-btn--ghost f-btn--sm" href="index.html">Beranda Web</a>
          <button type="button" class="f-icon-btn" data-theme-toggle aria-label="Ganti tema"></button>
        </div>
      </header>
    `;
  }

  if (bottomMount) {
    bottomMount.innerHTML = `
      <nav class="santri-bottom-nav" aria-label="Navigasi Bawah">
        ${navLinks.map(item => `
          <a class="${activeTab === item.key ? 'is-active' : ''}" href="${item.href}">
            ${iconSvg(item.icon, 18)}
            <span>${item.short}</span>
          </a>
        `).join('')}
      </nav>
    `;
  }

  applyTheme(getTheme());
  hydrateIcons();

  // Wire mobile sidebar drawer
  const toggleBtn = document.getElementById('atm-sidebar-toggle');
  const sidebar = document.getElementById('atm-sidebar');
  const backdrop = document.getElementById('atm-sidebar-backdrop');
  const closeSidebar = () => {
    sidebar?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
  };
  toggleBtn?.addEventListener('click', () => {
    sidebar?.classList.toggle('is-open');
    backdrop?.classList.toggle('is-open');
  });
  backdrop?.addEventListener('click', closeSidebar);

  // Wire logout
  const logoutBtn = document.getElementById('atm-logout-btn');
  logoutBtn?.addEventListener('click', async () => {
    await api.logout();
    showToast('Anda telah keluar dari akun.', 'info');
    setTimeout(() => { window.location.href = 'masuk.html'; }, 350);
  });
}

/* Format Indonesian date + optional Hijri calendar label */
export function formatTodayLabel() {
  const now = new Date();
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(now);
  } catch {
    return now.toDateString();
  }
}
