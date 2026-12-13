import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResetPasswordMutation, useSendResetOtpMutation } from '../hooks/useAuthActions.js';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function LupaSandiPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [stage, setStage] = useState(1);
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendSec, setResendSec] = useState(45);
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const otpRefs = useRef([]);

  const sendOtpMutation = useSendResetOtpMutation();
  const resetPasswordMutation = useResetPasswordMutation();

  useEffect(() => {
    if (stage !== 2 || resendSec <= 0) return;
    const t = setInterval(() => setResendSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [stage, resendSec]);

  return (
    <AuthLayout backTo="/masuk" backLabel="Kembali ke Masuk">
      {stage === 1 && (
        <>
          <div className="auth-header">
            <span className="v-icon-clean" style={{ width: 46, height: 46 }}><Icon name="shield" size={22} /></span>
            <h1>Pemulihan <em>Kata Sandi</em></h1>
            <p>Masukkan alamat email terdaftar untuk menerima kode verifikasi 6 digit.</p>
          </div>
          <form
            style={{ display: 'grid', gap: 14 }}
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await sendOtpMutation.mutateAsync({ email: contact.trim().toLowerCase() });
                setStage(2);
                setResendSec(45);
                showToast(`Kode OTP 6 digit dikirim ke ${contact}`, 'success');
              } catch (err) {
                showToast(err?.message || 'Gagal mengirim kode OTP. Pastikan alamat email valid.', 'error');
              }
            }}
          >
            <div className="co-field">
              <label htmlFor="otp-contact">Alamat Email Terdaftar</label>
              <input className="f-input" id="otp-contact" type="email" placeholder="nama@email.com" required value={contact} onChange={(e) => setContact(e.target.value)} />
            </div>
            <button type="submit" className="f-btn f-btn--primary" style={{ width: '100%' }} disabled={sendOtpMutation.isPending}>
              <span>{sendOtpMutation.isPending ? 'Mengirim...' : 'Kirim Kode OTP'}</span>
              <Icon name="arrow-right" size={15} />
            </button>
          </form>
        </>
      )}

      {stage === 2 && (
        <>
          <div className="auth-header">
            <span className="v-icon-clean" style={{ width: 46, height: 46 }}><Icon name="message-circle" size={22} /></span>
            <h1>Kode OTP <em>Terkirim</em></h1>
            <p>Masukkan 6 digit kode verifikasi yang dikirimkan ke <strong style={{ color: 'var(--ink)' }}>{contact}</strong>.</p>
          </div>
          <form
            style={{ display: 'grid', gap: 16 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (otp.join('').length < 6) {
                showToast('Masukkan seluruh 6 digit kode OTP.', 'error');
                return;
              }
              setStage(3);
              showToast('Silakan buat kata sandi baru Anda.', 'success');
            }}
          >
            <div className="otp-grid">
              {otp.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => { otpRefs.current[idx] = el; }}
                  className="otp-cell"
                  inputMode="numeric"
                  maxLength={1}
                  value={val}
                  aria-label={`Digit ${idx + 1}`}
                  required
                  onChange={(e) => {
                    const digit = e.target.value.replace(/\D/g, '').slice(0, 1);
                    const next = [...otp];
                    next[idx] = digit;
                    setOtp(next);
                    if (digit && otpRefs.current[idx + 1]) otpRefs.current[idx + 1].focus();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[idx] && otpRefs.current[idx - 1]) {
                      otpRefs.current[idx - 1].focus();
                    }
                  }}
                />
              ))}
            </div>
            <button type="submit" className="f-btn f-btn--primary" style={{ width: '100%' }}>
              <span>Lanjut Buat Sandi Baru</span>
              <Icon name="arrow-right" size={15} />
            </button>
          </form>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
            <button
              type="button"
              className="f-btn f-btn--ghost f-btn--sm"
              disabled={sendOtpMutation.isPending}
              onClick={async () => {
                if (resendSec > 0) return;
                try {
                  await sendOtpMutation.mutateAsync({ email: contact.trim().toLowerCase() });
                  setResendSec(45);
                  showToast(`Kode OTP dikirim ulang ke ${contact}`, 'info');
                } catch (err) {
                  showToast(err?.message || 'Gagal mengirim ulang OTP.', 'error');
                }
              }}
            >
              {resendSec > 0 ? `Kirim ulang dalam 00:${String(resendSec).padStart(2, '0')}` : 'Kirim ulang kode OTP'}
            </button>
            <button type="button" className="f-link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => setStage(1)}>
              Ubah Email
            </button>
          </div>
        </>
      )}

      {stage === 3 && (
        <>
          <div className="auth-header">
            <span className="v-icon-clean" style={{ width: 46, height: 46 }}><Icon name="check-circle" size={22} /></span>
            <h1>Buat Kata Sandi <em>Baru</em></h1>
            <p>Pastikan kata sandi baru minimal 8 karakter agar akun Anda tetap aman.</p>
          </div>
          <form
            style={{ display: 'grid', gap: 14 }}
            onSubmit={async (e) => {
              e.preventDefault();
              if (p1 !== p2) {
                showToast('Konfirmasi kata sandi tidak cocok.', 'error');
                return;
              }
              try {
                await resetPasswordMutation.mutateAsync({
                  email: contact.trim().toLowerCase(),
                  otp: otp.join(''),
                  password: p1,
                });
                showToast('Kata sandi diperbarui! Silakan masuk dengan sandi baru.', 'success');
                navigate('/masuk');
              } catch (err) {
                showToast(err?.message || 'Kode OTP tidak valid atau sudah kedaluwarsa.', 'error');
              }
            }}
          >
            <div className="co-field">
              <label htmlFor="new-p1">Kata Sandi Baru</label>
              <input className="f-input" id="new-p1" type="password" minLength={8} required value={p1} onChange={(e) => setP1(e.target.value)} placeholder="Minimal 8 karakter" />
            </div>
            <div className="co-field">
              <label htmlFor="new-p2">Ulangi Kata Sandi Baru</label>
              <input className="f-input" id="new-p2" type="password" minLength={8} required value={p2} onChange={(e) => setP2(e.target.value)} placeholder="Ulangi kata sandi baru" />
            </div>
            <button type="submit" className="f-btn f-btn--primary" style={{ width: '100%' }} disabled={resetPasswordMutation.isPending}>
              {resetPasswordMutation.isPending ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
