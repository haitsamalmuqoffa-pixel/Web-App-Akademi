import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useGoogleLoginMutation, useLoginMutation } from '../hooks/useAuthActions.js';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { GoogleLogo, Icon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function MasukPage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = searchParams.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const loginMutation = useLoginMutation();
  const googleMutation = useGoogleLoginMutation();

  const goAfterLogin = (u) => {
    if (nextUrl && nextUrl.startsWith('/')) {
      navigate(nextUrl);
      return;
    }
    navigate(u?.role === 'admin' ? '/admin' : '/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await loginMutation.mutateAsync({
        email: email.trim(),
        password,
        rememberMe,
      });
      const freshUser = (await refreshUser()) || data?.user;
      showToast(`Ahlan wa Sahlan, ${freshUser?.name || 'Peserta'}!`, 'success');
      goAfterLogin(freshUser);
    } catch (err) {
      setError(err?.message || 'Email atau kata sandi tidak cocok.');
    }
  };

  const handleGoogle = async () => {
    try {
      const callbackURL = nextUrl && nextUrl.startsWith('/') ? nextUrl : '/dashboard';
      const data = await googleMutation.mutateAsync({ callbackURL });
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      const freshUser = (await refreshUser()) || data?.user;
      if (freshUser) {
        showToast(`Masuk sebagai ${freshUser.name}`, 'success');
        goAfterLogin(freshUser);
      }
    } catch (err) {
      showToast(err?.message || 'Google OAuth belum dikonfigurasi pada server.', 'error');
    }
  };

  return (
    <AuthLayout backTo="/" backLabel="Kembali ke Beranda" rightActionTo="/daftar" rightActionLabel="Daftar Akun">
      <div className="auth-header">
        <img src="/shared/logo-akademi-mark.png" alt="Akademi TM" style={{ width: 40, height: 40, objectFit: 'contain' }} />
        <h1>Masuk ke <em>Akademi TM</em></h1>
        <p>Masuk ke akun Anda untuk melanjutkan kajian kitab kuning dan progres belajar.</p>
      </div>

      <button type="button" className="f-btn f-btn--google" onClick={handleGoogle} disabled={googleMutation.isPending}>
        <GoogleLogo />
        <span>{googleMutation.isPending ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
      </button>

      <div className="auth-divider">atau masuk dengan email</div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
        <div className="co-field">
          <label htmlFor="login-email">Alamat Email</label>
          <input
            className="f-input"
            id="login-email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="co-field">
          <label htmlFor="login-pass">Kata Sandi</label>
          <div className="auth-pass-wrap">
            <input
              className="f-input"
              id="login-pass"
              type={showPass ? 'text' : 'password'}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="auth-pass-toggle"
              onClick={() => setShowPass((s) => !s)}
              aria-label="Tampilkan sandi"
            >
              <Icon name={showPass ? 'eye-off' : 'eye'} size={16} />
            </button>
          </div>
        </div>

        <div className="co-row" style={{ fontSize: 13 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer', color: 'var(--ink-secondary)' }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ accentColor: 'var(--brand-gold)' }}
            />
            <span>Ingat saya</span>
          </label>
          <Link className="f-link" to="/lupa-sandi" style={{ fontSize: 13 }}>Lupa kata sandi?</Link>
        </div>

        {error && (
          <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--status-danger-bg)', color: 'var(--status-danger)', fontSize: 13 }}>
            {error}
          </div>
        )}

        <button type="submit" className="f-btn f-btn--primary" style={{ width: '100%' }} disabled={loginMutation.isPending}>
          <span>{loginMutation.isPending ? 'Memproses...' : 'Masuk'}</span>
          <Icon name="arrow-right" size={15} />
        </button>
      </form>

      <div style={{ textAlign: 'center', paddingTop: 12, borderTop: '1px solid var(--hairline-soft)', fontSize: 13, color: 'var(--ink-muted)' }}>
        Belum punya akun? <Link className="f-link" to={nextUrl ? `/daftar?next=${encodeURIComponent(nextUrl)}` : '/daftar'}>Buat akun baru</Link>
      </div>
    </AuthLayout>
  );
}
