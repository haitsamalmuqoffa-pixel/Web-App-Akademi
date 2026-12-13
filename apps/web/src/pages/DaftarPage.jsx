import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useGoogleLoginMutation, useRegisterMutation } from '../hooks/useAuthActions.js';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { GoogleLogo, Icon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function DaftarPage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = searchParams.get('next');
  const safeNext = nextUrl && nextUrl.startsWith('/') ? nextUrl : '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const registerMutation = useRegisterMutation();
  const googleMutation = useGoogleLoginMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (pass !== pass2) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        password: pass,
      });
      await refreshUser();
      showToast('Akun berhasil dibuat! Mengarahkan...', 'success');
      navigate(safeNext);
    } catch (err) {
      setError(err?.message || 'Gagal membuat akun. Periksa kembali data Anda.');
    }
  };

  const handleGoogle = async () => {
    try {
      const data = await googleMutation.mutateAsync({ callbackURL: safeNext });
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      const freshUser = (await refreshUser()) || data?.user;
      if (freshUser) {
        showToast(`Selamat bergabung, ${freshUser.name}!`, 'success');
        navigate(safeNext);
      }
    } catch (err) {
      showToast(err?.message || 'Google OAuth belum dikonfigurasi pada server.', 'error');
    }
  };

  return (
    <AuthLayout backTo="/" backLabel="Kembali ke Beranda" rightActionTo="/masuk" rightActionLabel="Masuk">
      <div className="auth-header">
        <img src="/shared/logo-akademi-mark.png" alt="Akademi TM" style={{ width: 40, height: 40, objectFit: 'contain' }} />
        <h1>Buat <em>Akun Baru</em></h1>
        <p>Mulai perjalanan belajar kitab kuning secara terstruktur bersama Dewan Asatidz.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 13 }}>
        <div className="co-field">
          <label htmlFor="reg-name">Nama Lengkap</label>
          <input className="f-input" id="reg-name" placeholder="Contoh: Ahmad Fauzi" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="co-field">
          <label htmlFor="reg-email">Email</label>
          <input className="f-input" id="reg-email" type="email" placeholder="nama@email.com" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="co-field">
          <label htmlFor="reg-wa">Nomor WhatsApp</label>
          <input className="f-input" id="reg-wa" type="tel" placeholder="0812-3456-7890" autoComplete="tel" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
        </div>
        <div className="co-field">
          <label htmlFor="reg-pass">Kata Sandi</label>
          <div className="auth-pass-wrap">
            <input className="f-input" id="reg-pass" type={showPass ? 'text' : 'password'} placeholder="Minimal 8 karakter" minLength={8} required value={pass} onChange={(e) => setPass(e.target.value)} />
            <button type="button" className="auth-pass-toggle" onClick={() => setShowPass((s) => !s)} aria-label="Tampilkan sandi">
              <Icon name={showPass ? 'eye-off' : 'eye'} size={16} />
            </button>
          </div>
        </div>
        <div className="co-field">
          <label htmlFor="reg-pass2">Konfirmasi Kata Sandi</label>
          <input className="f-input" id="reg-pass2" type={showPass ? 'text' : 'password'} placeholder="Ulangi kata sandi" minLength={8} required value={pass2} onChange={(e) => setPass2(e.target.value)} />
        </div>

        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 12.5, color: 'var(--ink-muted)', cursor: 'pointer', lineHeight: 1.5 }}>
          <input type="checkbox" required style={{ marginTop: 3, accentColor: 'var(--brand-gold)' }} />
          <span>
            Saya menyetujui <Link className="f-link" style={{ fontSize: 12.5 }} to="/terms">Syarat &amp; Ketentuan</Link> serta{' '}
            <Link className="f-link" style={{ fontSize: 12.5 }} to="/privacy">Kebijakan Privasi</Link> Akademi Taufiqul Mubtadiin.
          </span>
        </label>

        {error && (
          <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--status-danger-bg)', color: 'var(--status-danger)', fontSize: 13 }}>
            {error}
          </div>
        )}

        <button type="submit" className="f-btn f-btn--primary" style={{ width: '100%' }} disabled={registerMutation.isPending}>
          <span>{registerMutation.isPending ? 'Mendaftar...' : 'Daftar Sekarang'}</span>
          <Icon name="arrow-right" size={15} />
        </button>
      </form>

      <div className="auth-divider">atau daftar dengan</div>

      <button type="button" className="f-btn f-btn--google" onClick={handleGoogle} disabled={googleMutation.isPending}>
        <GoogleLogo />
        <span>{googleMutation.isPending ? 'Menghubungkan...' : 'Daftar dengan Google'}</span>
      </button>

      <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)' }}>
        Sudah punya akun? <Link className="f-link" to={nextUrl ? `/masuk?next=${encodeURIComponent(nextUrl)}` : '/masuk'}>Masuk di sini</Link>
      </div>
    </AuthLayout>
  );
}
