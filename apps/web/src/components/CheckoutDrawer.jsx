import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ACADEMY_META, EXTERNAL_CHECKOUT_LINKS, formatRupiah } from '@akademi/shared/data';
import { escapeHtml } from '../lib/escape-html.js';
import { useLoginMutation, useRegisterMutation } from '../hooks/useAuthActions.js';
import { useCheckoutMutation, useValidatePromoMutation } from '../hooks/useCommerce.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon, WhatsAppLogo } from './Icons.jsx';

const ADDON_PRINT_PRICE = 85000;
const ADMIN_WA_DISPLAY = '082342903422';
const ADMIN_WA_INTL = '6282342903422';

const BSI_ACCOUNT = {
  bank: 'Bank Syariah Indonesia (BSI)',
  shortBank: 'BSI',
  accountName: 'Haitsam Al Muqoffa',
  accountNumber: '7243214577'
};

const PAYMENT_METHODS = [
  {
    id: 'lynk_id',
    label: 'Lynk.id',
    bank: 'Pembayaran Otomatis via Lynk.id',
    subtitle: 'QRIS · VA · E-Wallet',
    tag: 'Otomatis'
  },
  {
    id: 'bank_bsi',
    label: 'Transfer Bank BSI',
    bank: BSI_ACCOUNT.bank,
    subtitle: `a.n. ${BSI_ACCOUNT.accountName}`,
    tag: 'Manual · WA'
  }
];

function formatHms(sec) {
  const s = Math.max(0, sec);
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function buildAdminWaUrl({ invoiceNo, programTitle, name, email, whatsapp, total, methodLabel, addonPrint }) {
  const lines = [
    "Assalamu'alaikum Admin Akademi Taufiqul Mubtadiin,",
    'Saya ingin konfirmasi pembayaran pendaftaran kelas:',
    '',
    `• No. Invoice: ${invoiceNo}`,
    `• Program / Kelas: ${programTitle}${addonPrint ? ' (+ Cetak Kitab Fisik)' : ''}`,
    `• Nama Peserta: ${name}`,
    `• Email: ${email}`,
    `• No. WhatsApp: ${whatsapp}`,
    `• Metode: ${methodLabel}`,
    `• Total Transfer: ${formatRupiah(total)}`,
    '',
    'Berikut saya lampirkan bukti transfernya. Mohon bantuannya untuk verifikasi akses kelas. Jazakumullahu khairan.'
  ];
  return `https://wa.me/${ADMIN_WA_INTL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function normalizeAsset(p) {
  if (!p) return '/shared/kitab-covers/khataman-risalah-jamiah.png';
  if (p.startsWith('http') || p.startsWith('/')) return p;
  return `/${p}`;
}

export function CheckoutDrawer({ program, onClose }) {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const validatePromoMutation = useValidatePromoMutation();
  const checkoutMutation = useCheckoutMutation();
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();

  const [step, setStep] = useState(1);
  const [addonPrint, setAddonPrint] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [promoMessage, setPromoMessage] = useState('');

  // Step 2: Participant & inline guest auth (quick-register or login)
  const [guestAuthMode, setGuestAuthMode] = useState('register'); // 'register' | 'login'
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');

  // Step 3 & 4: Payment & confirmation
  const [method, setMethod] = useState('bank_bsi');
  const [orderResult, setOrderResult] = useState(null);
  const [countdownSec, setCountdownSec] = useState(86385);

  const authSubmitting = loginMutation.isPending || registerMutation.isPending;
  const submitting = checkoutMutation.isPending;

  useEffect(() => {
    if (!program) return;
    setStep(1);
    setAddonPrint(false);
    setPromoCode('');
    setDiscountPct(0);
    setPromoMessage('');
    setGuestAuthMode('register');
    setPassword('');
    setShowPass(false);
    setAuthError('');
    setMethod('bank_bsi');
    setOrderResult(null);
    setName(user?.name || '');
    setWhatsapp(user?.whatsapp || '');
    setEmail(user?.email || '');
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [program, user]);

  useEffect(() => {
    if (!program) return;
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [program, onClose]);

  useEffect(() => {
    if (!program || step !== 3) return;
    setCountdownSec(86385);
    const t = setInterval(() => setCountdownSec(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [program, step]);

  if (!program) return null;

  const base = Number(program.price || 0);
  const addon = addonPrint ? ADDON_PRINT_PRICE : 0;
  const subtotal = base + addon;
  const discount = Math.round(subtotal * (discountPct / 100));
  const total = Math.max(0, subtotal - discount);
  const activeMethod = PAYMENT_METHODS.find(m => m.id === method) || PAYMENT_METHODS[1];
  const isManualBsi = method === 'bank_bsi';
  const isLynkId = method === 'lynk_id';
  const isRisalahProgram = program.id === 'prg_risalah_jamiah' || program.slug === 'khataman-risalah-jamiah';
  const directLynkUrl = isRisalahProgram ? EXTERNAL_CHECKOUT_LINKS.risalahJamiah : null;
  const resolvedLynkUrl = orderResult?.paymentUrl || directLynkUrl;
  const cover = normalizeAsset(program.coverImage || program.cover_image);

  const invoiceNo = orderResult?.invoice_no || orderResult?.invoiceNo || `INV-ATM-${Date.now().toString().slice(-6)}`;
  const waConfirmUrl =
    orderResult?.whatsappConfirmUrl ||
    buildAdminWaUrl({
      invoiceNo,
      programTitle: program.title,
      name: name || 'Peserta',
      email: email || '-',
      whatsapp: whatsapp || '-',
      total,
      methodLabel: isManualBsi
        ? `Transfer Bank ${BSI_ACCOUNT.shortBank} (${BSI_ACCOUNT.accountNumber} a.n. ${BSI_ACCOUNT.accountName})`
        : 'Lynk.id (Pembayaran Otomatis)',
      addonPrint
    });

  const labels = [
    ['Langkah 1 dari 3', 'Ringkasan Kelas'],
    ['Langkah 2 dari 3', user ? 'Data Peserta' : 'Data Peserta & Akun'],
    ['Langkah 3 dari 3', 'Metode Pembayaran'],
    ['Konfirmasi', isManualBsi ? 'Menunggu Konfirmasi Transfer' : 'Pesanan Dibuat']
  ];
  const [stepLabel, title] = labels[step - 1] || labels[0];

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      showToast('Masukkan kode promo terlebih dahulu.', 'info');
      return;
    }
    try {
      const data = await validatePromoMutation.mutateAsync(code);
      if (data?.valid) {
        setDiscountPct(Number(data.discount_pct || 0));
        setPromoMessage(`Kode ${code} aktif — hemat ${data.discount_pct}%!`);
        showToast(`Diskon ${data.discount_pct}% berhasil diterapkan.`, 'success');
      }
    } catch (err) {
      setDiscountPct(0);
      const msg = err?.message || 'Kode promo tidak ditemukan.';
      setPromoMessage(msg);
      showToast(msg, 'error');
    }
  };

  const handleStep2Submit = async e => {
    e.preventDefault();
    setAuthError('');

    // Already authenticated user -> validate participant info & continue
    if (user) {
      if (!name.trim() || !whatsapp.trim() || !email.trim()) {
        setAuthError('Mohon lengkapi nama, nomor WhatsApp, dan email.');
        return;
      }
      setStep(3);
      return;
    }

    // Guest inline login via Better Auth React Client
    if (guestAuthMode === 'login') {
      if (!email.trim() || !password) {
        setAuthError('Masukkan email dan kata sandi akun Anda.');
        return;
      }
      try {
        const data = await loginMutation.mutateAsync({
          email: email.trim().toLowerCase(),
          password,
        });
        const refreshed = (await refreshUser()) || data?.user;
        if (refreshed) {
          setName(refreshed.name || name);
          setWhatsapp(refreshed.whatsapp || whatsapp);
          setEmail(refreshed.email || email);
        }
        showToast(`Berhasil masuk sebagai ${refreshed?.name || email}!`, 'success');
        setStep(3);
      } catch (err) {
        if (err?.offline) {
          showToast('Server sedang offline — melanjutkan ke instruksi transfer manual.', 'info');
          setStep(3);
        } else {
          setAuthError(err?.message || 'Email atau kata sandi tidak cocok.');
        }
      }
      return;
    }

    // Guest quick-register via Better Auth React Client
    if (!name.trim() || !whatsapp.trim() || !email.trim()) {
      setAuthError('Mohon lengkapi nama lengkap, nomor WhatsApp, dan email.');
      return;
    }
    if (password.length < 8) {
      setAuthError('Kata sandi akun minimal 8 karakter.');
      return;
    }

    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        whatsapp: whatsapp.trim(),
        password,
        utmSource: 'web_checkout_drawer',
      });
      await refreshUser();
      showToast('Akun santri otomatis dibuat! Lanjutkan ke pembayaran.', 'success');
      setStep(3);
    } catch (err) {
      if (err?.status === 409 || /exist|terdaftar|already/i.test(String(err?.message || ''))) {
        setGuestAuthMode('login');
        setPassword('');
        setAuthError('Email ini sudah terdaftar. Silakan masukkan kata sandi akun Anda untuk melanjutkan.');
      } else if (err?.offline) {
        showToast('Server sedang offline — melanjutkan ke instruksi transfer manual.', 'info');
        setStep(3);
      } else {
        setAuthError(err?.message || 'Gagal membuat akun otomatis. Periksa kembali data Anda.');
      }
    }
  };

  const handleConfirmPayment = async () => {
    try {
      const data = await checkoutMutation.mutateAsync({
        program_id: program.id,
        name,
        whatsapp,
        email,
        payment_method: isManualBsi ? 'Transfer Bank BSI' : 'Lynk.id',
        promo_code: discountPct > 0 ? promoCode.trim().toUpperCase() : undefined,
        addon_print: addonPrint,
        mode: 'pending',
        utm_source: 'web_checkout_drawer',
      });
      const ord = data?.order || data;
      const finalLynkUrl = ord?.paymentUrl || directLynkUrl;
      setOrderResult(finalLynkUrl ? { ...ord, paymentUrl: finalLynkUrl } : ord);
      setStep(4);
      if (isLynkId && finalLynkUrl) {
        showToast('Mengarahkan ke halaman pembayaran Lynk.id...', 'success');
        window.open(finalLynkUrl, '_blank', 'noopener,noreferrer');
      } else {
        showToast(
          isManualBsi
            ? 'Pesanan dicatat! Silakan konfirmasi bukti transfer ke WhatsApp Admin.'
            : 'Pesanan Lynk.id dicatat! Selesaikan pembayaran atau hubungi Admin.',
          'success'
        );
      }
    } catch (err) {
      if (err?.status === 401) {
        showToast('Sesi akun diperlukan untuk menyimpan pesanan. Silakan masuk atau daftar pada langkah 2.', 'info');
        setStep(2);
        return;
      }

      const localInv = `INV-ATM-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 899999))}`;
      setOrderResult({ invoice_no: localInv, payment_status: 'pending', paymentUrl: directLynkUrl, _local: true });
      setStep(4);
      if (isLynkId && directLynkUrl) {
        showToast('Mengarahkan ke halaman pembayaran Lynk.id...', 'success');
        window.open(directLynkUrl, '_blank', 'noopener,noreferrer');
      } else {
        showToast(
          isManualBsi
            ? 'Silakan kirim bukti transfer BSI ke WhatsApp Admin untuk aktivasi kelas.'
            : 'API Lynk.id belum terhubung — Anda dapat konfirmasi langsung ke Admin via WhatsApp.',
          'info'
        );
      }
    }
  };

  const openReceiptWindow = () => {
    const nowStr = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(new Date());
    const statusLabel = orderResult?.payment_status === 'paid' ? 'LUNAS' : 'MENUNGGU VERIFIKASI';
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Invoice ${escapeHtml(invoiceNo)}</title>
    <style>body{font-family:system-ui,sans-serif;background:#faf8f2;color:#141210;margin:0;padding:32px}.sheet{max-width:560px;margin:0 auto;background:#fff;border:1px solid #d4a853;border-radius:14px;padding:28px}h1{font-family:Georgia,serif;margin:0 0 4px;font-size:24px}.muted{color:#646470;font-size:13px}.badge{display:inline-block;padding:4px 10px;border-radius:99px;background:#fef3c7;color:#92400e;font-weight:700;font-size:12px}table{width:100%;border-collapse:collapse;margin-top:20px;font-size:14px}td{padding:10px 0;border-bottom:1px solid #eee}td:last-child{text-align:right;font-weight:600}.total td{font-size:17px;border-bottom:0;color:#9a6b16}@media print{.no-print{display:none}}</style></head>
    <body><div class="sheet"><div style="display:flex;justify-content:space-between;align-items:center"><div><h1>Akademi Taufiqul Mubtadiin</h1><div class="muted">${escapeHtml(ACADEMY_META.motto)}</div></div><span class="badge">${statusLabel}</span></div>
    <table><tr><td>No. Invoice</td><td>${escapeHtml(invoiceNo)}</td></tr><tr><td>Program / Kelas</td><td>${escapeHtml(program.title)}</td></tr><tr><td>Nama Peserta</td><td>${escapeHtml(name)}</td></tr><tr><td>Email / WhatsApp</td><td>${escapeHtml(email)} · ${escapeHtml(whatsapp)}</td></tr><tr><td>Waktu Transaksi</td><td>${escapeHtml(nowStr)}</td></tr><tr><td>Metode Pembayaran</td><td>${escapeHtml(activeMethod.bank)}</td></tr>${isManualBsi ? `<tr><td>Rekening Tujuan</td><td>BSI ${BSI_ACCOUNT.accountNumber} a.n. ${BSI_ACCOUNT.accountName}</td></tr>` : ''}<tr class="total"><td>Total Pembayaran</td><td>${formatRupiah(total)}</td></tr></table>
    <p class="muted" style="margin-top:20px">Konfirmasi pembayaran via WhatsApp Admin: ${ADMIN_WA_DISPLAY}.</p>
    <button class="no-print" onclick="window.print()" style="margin-top:12px;padding:10px 18px;border:0;border-radius:8px;background:#e5b557;font-weight:700;cursor:pointer">Cetak / Simpan PDF</button></div></body></html>`;
    const w = window.open('', '_blank', 'width=680,height=720');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
    else showToast('Izinkan popup browser untuk mencetak invoice.', 'info');
  };

  return (
    <div
      className="co-backdrop is-open"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="co-drawer" role="dialog" aria-modal="true" aria-labelledby="co-title">
        <div className="co-progress">
          {[1, 2, 3, 4].map(n => <i key={n} className={n <= step ? 'is-done' : ''} />)}
        </div>
        <div className="co-head">
          <div>
            <small>{stepLabel}</small>
            <h2 id="co-title">{title}</h2>
          </div>
          <button type="button" className="f-icon-btn f-icon-btn--ghost" onClick={onClose} aria-label="Tutup checkout">
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="co-body">
          {step === 1 && (
            <>
              <div className="co-item-card">
                <img className="co-item-thumb" src={cover} alt={program.title} />
                <div style={{ minWidth: 0 }}>
                  <span className="f-badge f-badge--gold" style={{ marginBottom: 6 }}>
                    {program.trackLabel || program.track_label || 'Program Kajian'}
                  </span>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 500, lineHeight: 1.25 }}>
                    {program.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                    {program.sessions || program.sessions_count || 6} Sesi · {program.format || 'Rekaman HD'}
                  </div>
                </div>
              </div>

              <label className="co-addon">
                <input
                  type="checkbox"
                  checked={addonPrint}
                  onChange={e => setAddonPrint(e.target.checked)}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>Cetak Kitab Fisik &amp; Ekspedisi</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                    Naskah matan kitab cetak eksklusif dikirim ke alamat Anda.
                  </div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--brand-gold)', whiteSpace: 'nowrap' }}>
                  +{formatRupiah(ADDON_PRINT_PRICE)}
                </span>
              </label>

              <div className="co-field">
                <label htmlFor="co-promo-input">Kode Promo / Beasiswa (opsional)</label>
                <div className="co-promo-row">
                  <input
                    className="f-input"
                    id="co-promo-input"
                    placeholder="Contoh: TAUFQ25 atau TASISBUNDLE"
                    value={promoCode}
                    onChange={e => setPromoCode(e.target.value)}
                  />
                  <button type="button" className="f-btn f-btn--secondary f-btn--sm" onClick={handleApplyPromo}>
                    Terapkan
                  </button>
                </div>
                {promoMessage && (
                  <small style={{ fontSize: 12, color: discountPct > 0 ? 'var(--status-success)' : 'var(--status-danger)' }}>
                    {promoMessage}
                  </small>
                )}
              </div>

              <div className="co-totals">
                <div className="co-row">
                  <span style={{ color: 'var(--ink-muted)' }}>Biaya Kelas</span>
                  <span className="f-num" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                    {(program.originalPrice || program.original_price) > base && (
                      <del style={{ color: 'var(--ink-subtle)', fontSize: 12 }}>
                        {formatRupiah(program.originalPrice || program.original_price)}
                      </del>
                    )}
                    <span>{formatRupiah(base)}</span>
                  </span>
                </div>
                {addon > 0 && (
                  <div className="co-row">
                    <span style={{ color: 'var(--ink-muted)' }}>Add-on Kitab Fisik</span>
                    <span className="f-num">{formatRupiah(addon)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="co-row" style={{ color: 'var(--status-success)' }}>
                    <span>Diskon ({discountPct}%)</span>
                    <span className="f-num">-{formatRupiah(discount)}</span>
                  </div>
                )}
                <div className="co-row co-row--total">
                  <span>Total Pembayaran</span>
                  <span className="f-num" style={{ color: 'var(--brand-gold)' }}>{formatRupiah(total)}</span>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="co-totals" style={{ padding: '12px 14px' }}>
                <div className="co-row">
                  <span style={{ color: 'var(--ink-muted)' }}>Program Dipilih</span>
                  <strong style={{ fontSize: 13 }}>{program.title}</strong>
                </div>
                <div className="co-row">
                  <span style={{ color: 'var(--ink-muted)' }}>Total Tagihan</span>
                  <strong className="f-num" style={{ color: 'var(--brand-gold)' }}>{formatRupiah(total)}</strong>
                </div>
              </div>

              {user ? (
                <div className="co-auth-pill">
                  <Icon name="check-circle" size={15} style={{ color: 'var(--status-success)' }} />
                  <span>Masuk sebagai <strong>{user.email}</strong></span>
                </div>
              ) : (
                <div className="co-auth-switch" role="tablist" aria-label="Pilih mode akun checkout">
                  <button
                    type="button"
                    className={guestAuthMode === 'register' ? 'is-active' : ''}
                    onClick={() => { setGuestAuthMode('register'); setAuthError(''); }}
                  >
                    Daftar Cepat (Baru)
                  </button>
                  <button
                    type="button"
                    className={guestAuthMode === 'login' ? 'is-active' : ''}
                    onClick={() => { setGuestAuthMode('login'); setAuthError(''); }}
                  >
                    Sudah Punya Akun
                  </button>
                </div>
              )}

              <form
                id="co-step2-form"
                style={{ display: 'grid', gap: 13 }}
                onSubmit={handleStep2Submit}
              >
                {(user || guestAuthMode === 'register') && (
                  <>
                    <div className="co-field">
                      <label htmlFor="co-name">Nama Lengkap (untuk E-Sertifikat)</label>
                      <input className="f-input" id="co-name" required value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Ahmad Fauzan" />
                    </div>
                    <div className="co-field">
                      <label htmlFor="co-wa">Nomor WhatsApp Aktif</label>
                      <input className="f-input" id="co-wa" type="tel" required value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="0812-3456-7890" />
                    </div>
                  </>
                )}

                <div className="co-field">
                  <label htmlFor="co-email">Alamat Email</label>
                  <input className="f-input" id="co-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" />
                </div>

                {!user && (
                  <div className="co-field">
                    <div className="co-row">
                      <label htmlFor="co-pass">
                        {guestAuthMode === 'register' ? 'Buat Kata Sandi Akun' : 'Kata Sandi Akun'}
                      </label>
                      {guestAuthMode === 'login' && (
                        <Link className="f-link" style={{ fontSize: 12 }} to="/lupa-sandi" onClick={onClose}>
                          Lupa sandi?
                        </Link>
                      )}
                    </div>
                    <div className="auth-pass-wrap">
                      <input
                        className="f-input"
                        id="co-pass"
                        type={showPass ? 'text' : 'password'}
                        minLength={8}
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder={guestAuthMode === 'register' ? 'Minimal 8 karakter (untuk login Dasbor)' : 'Masukkan kata sandi Anda'}
                      />
                      <button
                        type="button"
                        className="auth-pass-toggle"
                        onClick={() => setShowPass(s => !s)}
                        aria-label="Tampilkan sandi"
                      >
                        <Icon name={showPass ? 'eye-off' : 'eye'} size={16} />
                      </button>
                    </div>
                    {guestAuthMode === 'register' && (
                      <small className="f-caption" style={{ fontSize: 11.5 }}>
                        Akun santri akan otomatis dibuat agar akses kelas, invoice, &amp; sertifikat tersimpan di Dasbor Belajar.
                      </small>
                    )}
                  </div>
                )}

                {authError && (
                  <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--status-danger-bg)', color: 'var(--status-danger)', fontSize: 12.5 }}>
                    {authError}
                  </div>
                )}
              </form>
            </>
          )}

          {step === 3 && (
            <>
              <div className="co-pay-grid">
                {PAYMENT_METHODS.map(pm => (
                  <button
                    key={pm.id}
                    type="button"
                    className={`co-pay-opt ${method === pm.id ? 'is-active' : ''}`}
                    onClick={() => setMethod(pm.id)}
                  >
                    <div className="co-pay-opt__top">
                      <strong>{pm.label}</strong>
                      <span className="co-pay-opt__tag">{pm.tag}</span>
                    </div>
                    <small>{pm.subtitle}</small>
                  </button>
                ))}
              </div>

              {isManualBsi ? (
                <div className="co-bank-box">
                  <div className="co-row">
                    <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>{BSI_ACCOUNT.bank}</strong>
                    <span className="f-badge f-badge--warn">Batas: {formatHms(countdownSec)}</span>
                  </div>

                  <div className="co-bank-details">
                    <div>
                      <span className="f-caption" style={{ display: 'block', fontSize: 11.5 }}>Nomor Rekening BSI</span>
                      <div className="co-va-num">{BSI_ACCOUNT.accountNumber}</div>
                    </div>
                    <button
                      type="button"
                      className="f-btn f-btn--secondary f-btn--sm"
                      onClick={async () => {
                        try { await navigator.clipboard.writeText(BSI_ACCOUNT.accountNumber); } catch {}
                        showToast('Nomor rekening BSI 7243214577 disalin.', 'success');
                      }}
                    >
                      <Icon name="copy" size={13} />
                      <span>Salin</span>
                    </button>
                  </div>

                  <div className="co-bank-meta">
                    <div className="co-row" style={{ fontSize: 13 }}>
                      <span style={{ color: 'var(--ink-muted)' }}>Atas Nama</span>
                      <strong>{BSI_ACCOUNT.accountName}</strong>
                    </div>
                    <div className="co-row" style={{ fontSize: 13 }}>
                      <span style={{ color: 'var(--ink-muted)' }}>Nominal Transfer</span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <strong className="f-num" style={{ color: 'var(--brand-gold)' }}>{formatRupiah(total)}</strong>
                        <button
                          type="button"
                          className="f-link"
                          style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: 12, padding: 0 }}
                          onClick={async () => {
                            try { await navigator.clipboard.writeText(String(total)); } catch {}
                            showToast('Nominal transfer disalin.', 'success');
                          }}
                        >
                          Salin
                        </button>
                      </div>
                    </div>
                  </div>

                  <ol className="co-bank-steps">
                    <li>Transfer tepat sebesar <strong>{formatRupiah(total)}</strong> ke rekening BSI <strong>{BSI_ACCOUNT.accountNumber}</strong> a.n. <strong>{BSI_ACCOUNT.accountName}</strong>.</li>
                    <li>Klik tombol <strong>Saya Sudah Transfer</strong> di bawah untuk mencatat pesanan Anda.</li>
                    <li>Konfirmasi bukti transfer langsung ke WhatsApp Admin (<strong>{ADMIN_WA_DISPLAY}</strong>).</li>
                  </ol>
                </div>
              ) : (
                <div className="co-bank-box">
                  <div className="co-row">
                    <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>Pembayaran Otomatis · Lynk.id</strong>
                    <span className="f-badge f-badge--gold">Instan</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                    Mendukung pembayaran instan via <strong>QRIS, Virtual Account (BSI/BCA/Mandiri/BRI), dan E-Wallet</strong> melalui gateway <strong>Lynk.id</strong>. Setelah transaksi selesai, akses kelas akan otomatis aktif.
                  </p>
                  <div className="co-row" style={{ fontSize: 13, paddingTop: 8, borderTop: '1px solid var(--hairline-soft)' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Total Tagihan</span>
                    <strong className="f-num" style={{ color: 'var(--brand-gold)', fontSize: 16 }}>{formatRupiah(total)}</strong>
                  </div>
                </div>
              )}

              <div className="co-totals" style={{ fontSize: 13 }}>
                <div className="co-row"><span style={{ color: 'var(--ink-muted)' }}>Peserta</span><span>{name}</span></div>
                <div className="co-row"><span style={{ color: 'var(--ink-muted)' }}>WhatsApp</span><span>{whatsapp}</span></div>
                <div className="co-row co-row--total">
                  <span>Total Dibayar</span>
                  <span className="f-num" style={{ color: 'var(--brand-gold)' }}>{formatRupiah(total)}</span>
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <div style={{ textAlign: 'center', display: 'grid', gap: 14 }}>
              <div className="co-success-badge">
                <Icon name="check-circle" size={32} />
              </div>
              <div>
                <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500 }}>
                  {isManualBsi ? 'Pesanan Tercatat! Konfirmasi ke Admin' : 'Pesanan Lynk.id Dibuat!'}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                  {isManualBsi ? (
                    <>
                      Silakan kirim bukti transfer ke rekening <strong>BSI {BSI_ACCOUNT.accountNumber}</strong> a.n. <strong>{BSI_ACCOUNT.accountName}</strong> melalui WhatsApp Admin agar akses kelas <strong>{program.title}</strong> segera diaktifkan.
                    </>
                  ) : (
                    <>
                      Selesaikan pembayaran melalui tautan <strong>Lynk.id</strong> atau hubungi Admin via WhatsApp jika membutuhkan bantuan verifikasi untuk kelas <strong>{program.title}</strong>.
                    </>
                  )}
                </p>
              </div>

              <div className="co-totals" style={{ textAlign: 'left', fontSize: 13 }}>
                <div className="co-row">
                  <span style={{ color: 'var(--ink-muted)' }}>No. Invoice</span>
                  <strong className="f-num">{invoiceNo}</strong>
                </div>
                <div className="co-row">
                  <span style={{ color: 'var(--ink-muted)' }}>Nama Peserta</span>
                  <strong>{name}</strong>
                </div>
                <div className="co-row">
                  <span style={{ color: 'var(--ink-muted)' }}>Metode</span>
                  <span>{isManualBsi ? `BSI · ${BSI_ACCOUNT.accountNumber}` : 'Lynk.id'}</span>
                </div>
                <div className="co-row co-row--total">
                  <span>Total Pembayaran</span>
                  <strong className="f-num" style={{ color: 'var(--brand-gold)' }}>{formatRupiah(total)}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="co-foot">
          {step === 1 && (
            <button type="button" className="f-btn f-btn--primary" style={{ width: '100%' }} onClick={() => setStep(2)}>
              <span>Lanjutkan ke Data Peserta</span>
              <Icon name="arrow-right" size={15} />
            </button>
          )}
          {step === 2 && (
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="f-btn f-btn--secondary" onClick={() => setStep(1)} disabled={authSubmitting}>Kembali</button>
              <button type="submit" form="co-step2-form" className="f-btn f-btn--primary" style={{ flex: 1 }} disabled={authSubmitting}>
                <span>
                  {authSubmitting
                    ? 'Memverifikasi Akun...'
                    : user
                      ? 'Pilih Metode Pembayaran'
                      : guestAuthMode === 'login'
                        ? 'Masuk & Lanjut Bayar'
                        : 'Buat Akun & Lanjut Bayar'}
                </span>
                <Icon name="arrow-right" size={15} />
              </button>
            </div>
          )}
          {step === 3 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="f-btn f-btn--secondary" onClick={() => setStep(2)} disabled={submitting}>Kembali</button>
                <button type="button" className="f-btn f-btn--primary" style={{ flex: 1 }} onClick={handleConfirmPayment} disabled={submitting}>
                  <span>
                    {submitting
                      ? 'Memproses...'
                      : isManualBsi
                        ? 'Saya Sudah Transfer'
                        : 'Bayar via Lynk.id'}
                  </span>
                  <Icon name={isManualBsi ? 'check' : 'arrow-right'} size={15} />
                </button>
              </div>
              {isManualBsi && (
                <a
                  className="f-btn co-wa-btn f-btn--sm"
                  href={waConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppLogo size={16} />
                  <span>Chat Konfirmasi ke Admin ({ADMIN_WA_DISPLAY})</span>
                </a>
              )}
            </div>
          )}
          {step === 4 && (
            <div style={{ display: 'grid', gap: 8 }}>
              {isLynkId && resolvedLynkUrl && (
                <a
                  className="f-btn f-btn--primary"
                  style={{ width: '100%' }}
                  href={resolvedLynkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Lanjutkan Pembayaran di Lynk.id</span>
                  <Icon name="arrow-up-right" size={15} />
                </a>
              )}
              <a
                className="f-btn co-wa-btn"
                style={{ width: '100%' }}
                href={waConfirmUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppLogo size={18} />
                <span>Konfirmasi Transfer via WhatsApp Admin</span>
              </a>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="f-btn f-btn--secondary f-btn--sm" style={{ flex: 1 }} onClick={openReceiptWindow}>
                  <Icon name="download" size={14} />
                  <span>Cetak Invoice</span>
                </button>
                <button
                  type="button"
                  className="f-btn f-btn--secondary f-btn--sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    onClose();
                    navigate(user ? '/dashboard' : `/detail-kelas?slug=${encodeURIComponent(program.slug)}`);
                  }}
                >
                  {user ? 'Dasbor Belajar' : 'Tutup'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
