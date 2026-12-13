import React, { useEffect, useState } from 'react';
import { formatRupiah } from '@akademi/shared/data';
import { arabicSizeToPx, getInitials, getStudyPrefs, saveStudyPrefs } from '@akademi/shared/prefs';
import { useChangePasswordMutation } from '../hooks/useAuthActions.js';
import { useSantriDashboardQuery } from '../hooks/useDashboard.js';
import { useUpdatePreferencesMutation, useUpdateProfileMutation } from '../hooks/useUser.js';
import { PortalLayout } from '../components/PortalLayout.jsx';
import { Icon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const HARAKAT_RE = /[\u064B-\u065F\u0670]/g;
const SAMPLE_AR = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ';
const SIZE_LABELS = { small: 'Kecil (20px)', medium: 'Sedang (24px)', large: 'Besar (29px)' };

export function ProfilPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const { data: dashData } = useSantriDashboardQuery({ enabled: Boolean(user) });
  const updateProfileMutation = useUpdateProfileMutation();
  const updatePreferencesMutation = useUpdatePreferencesMutation();
  const changePasswordMutation = useChangePasswordMutation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [prefs, setPrefs] = useState(() => getStudyPrefs());
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newPass2, setNewPass2] = useState('');

  const orders = Array.isArray(dashData?.orders) ? dashData.orders : [];

  useEffect(() => {
    const u = dashData?.user || user;
    if (!u) return;
    setName(u.name || '');
    setEmail(u.email || '');
    setWhatsapp(u.whatsapp || '');
    if (u.study_prefs) {
      setPrefs((prev) => ({ ...prev, ...u.study_prefs }));
    }
  }, [user, dashData]);

  const handleSaveProfile = async e => {
    e.preventDefault();
    try {
      await updateProfileMutation.mutateAsync({ name: name.trim(), whatsapp: whatsapp.trim() });
      await refreshUser();
      showToast('Profil berhasil diperbarui.', 'success');
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan perubahan profil.', 'error');
    }
  };

  return (
    <PortalLayout activeTab="profil" pageTitle="Profil & Pengaturan">
      <section>
        <span className="f-badge f-badge--gold">Akun Aktif</span>
        <h1 style={{ margin: '6px 0', fontFamily: 'var(--font-serif)', fontSize: 'clamp(26px, 3vw, 34px)', fontWeight: 500 }}>Profil &amp; Pengaturan</h1>
        <p className="f-caption" style={{ margin: 0, fontSize: 14 }}>Kelola informasi akun, keamanan, preferensi baca kitab kuning, dan riwayat pembayaran Anda.</p>
      </section>

      <div className="pr-bento">
        <div style={{ display: 'grid', gap: 18 }}>
          <section className="f-card">
            <div className="co-row" style={{ marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: '0 0 3px', fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 500 }}>Informasi Akun</h2>
                <span className="f-caption">Data identitas yang digunakan pada E-Sertifikat dan kelas.</span>
              </div>
              <Icon name="user" size={18} style={{ color: 'var(--brand-gold)' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 16, borderBottom: '1px solid var(--hairline-soft)', marginBottom: 16 }}>
              <div style={{ width: 60, height: 60, borderRadius: 14, background: 'var(--semantic-gold-bg)', border: '1px solid var(--hairline-gold)', color: 'var(--brand-gold-soft)', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 600 }}>
                {getInitials(name || 'Peserta')}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: 14 }}>{name || 'Peserta Akademi'}</strong>
                <span className="f-caption">{email || 'Memuat akun...'}</span>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 14 }}>
              <div className="co-field">
                <label htmlFor="pr-name">Nama Lengkap</label>
                <input className="f-input" id="pr-name" required value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                <div className="co-field">
                  <label htmlFor="pr-email">Email</label>
                  <input className="f-input" id="pr-email" type="email" disabled style={{ opacity: 0.72 }} value={email} />
                </div>
                <div className="co-field">
                  <label htmlFor="pr-wa">Nomor WhatsApp</label>
                  <input className="f-input" id="pr-wa" type="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="0812-xxxx-xxxx" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="f-btn f-btn--primary f-btn--sm" disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </section>

          <section className="f-card">
            <div className="co-row" style={{ marginBottom: 14 }}>
              <div>
                <h2 style={{ margin: '0 0 3px', fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 500 }}>Keamanan Akun</h2>
                <span className="f-caption">Perbarui kata sandi secara berkala untuk menjaga keamanan akun Anda.</span>
              </div>
              <Icon name="shield" size={18} style={{ color: 'var(--brand-gold)' }} />
            </div>
            <form
              style={{ display: 'grid', gap: 12 }}
              onSubmit={async e => {
                e.preventDefault();
                if (newPass !== newPass2) {
                  showToast('Konfirmasi kata sandi baru tidak cocok.', 'error');
                  return;
                }
                try {
                  await changePasswordMutation.mutateAsync({ currentPassword: oldPass, newPassword: newPass });
                  setOldPass(''); setNewPass(''); setNewPass2('');
                  showToast('Kata sandi berhasil diperbarui.', 'success');
                } catch (err) {
                  showToast(err?.message || 'Kata sandi saat ini tidak cocok.', 'error');
                }
              }}
            >
              <div className="co-field">
                <label htmlFor="pr-old">Kata Sandi Saat Ini</label>
                <input className="f-input" id="pr-old" type="password" required value={oldPass} onChange={e => setOldPass(e.target.value)} placeholder="Masukkan kata sandi saat ini" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                <div className="co-field">
                  <label htmlFor="pr-n1">Kata Sandi Baru</label>
                  <input className="f-input" id="pr-n1" type="password" minLength={8} required value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Minimal 8 karakter" />
                </div>
                <div className="co-field">
                  <label htmlFor="pr-n2">Konfirmasi Kata Sandi</label>
                  <input className="f-input" id="pr-n2" type="password" minLength={8} required value={newPass2} onChange={e => setNewPass2(e.target.value)} placeholder="Ulangi kata sandi baru" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="f-btn f-btn--secondary f-btn--sm">Perbarui Kata Sandi</button>
              </div>
            </form>
          </section>
        </div>

        <section className="f-card" style={{ display: 'grid', gap: 14 }}>
          <div className="co-row">
            <div>
              <h2 style={{ margin: '0 0 3px', fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 500 }}>Preferensi Belajar</h2>
              <span className="f-caption">Langsung tersinkron ke Ruang Belajar.</span>
            </div>
            <Icon name="settings" size={18} style={{ color: 'var(--brand-gold)' }} />
          </div>

          <div className="pr-toggle-row">
            <div>
              <strong style={{ display: 'block', fontSize: 13.5 }}>Tampilkan Harakat Secara Default</strong>
              <span className="f-caption">Menampilkan tanda baca (syakal) pada teks Arab saat membuka kitab.</span>
            </div>
            <label className="pr-switch">
              <input type="checkbox" checked={prefs.showHarakat} onChange={e => setPrefs(p => ({ ...p, showHarakat: e.target.checked }))} />
              <span />
            </label>
          </div>

          <div className="pr-toggle-row">
            <div>
              <strong style={{ display: 'block', fontSize: 13.5 }}>Notifikasi Jadwal Kajian via WhatsApp</strong>
              <span className="f-caption">Pengingat 30 menit sebelum sesi kajian Live Zoom dimulai.</span>
            </div>
            <label className="pr-switch">
              <input type="checkbox" checked={prefs.waReminders} onChange={e => setPrefs(p => ({ ...p, waReminders: e.target.checked }))} />
              <span />
            </label>
          </div>

          <div className="pr-toggle-row">
            <div>
              <strong style={{ display: 'block', fontSize: 13.5 }}>Mode Kertas Kitab Hangat (PDF Reader)</strong>
              <span className="f-caption">Gunakan latar krem hangat (#faf6eb) di panel baca kitab.</span>
            </div>
            <label className="pr-switch">
              <input type="checkbox" checked={prefs.kitabPaper} onChange={e => setPrefs(p => ({ ...p, kitabPaper: e.target.checked }))} />
              <span />
            </label>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <strong style={{ fontSize: 13.5 }}>Ukuran Font Teks Arab</strong>
            <div className="pr-size-grid">
              {['small', 'medium', 'large'].map(sz => (
                <button
                  key={sz}
                  type="button"
                  className={`pr-size-btn ${prefs.arabicSize === sz ? 'is-active' : ''}`}
                  onClick={() => setPrefs(p => ({ ...p, arabicSize: sz }))}
                >
                  {sz === 'small' ? 'Kecil' : sz === 'large' ? 'Besar' : 'Sedang'}
                </button>
              ))}
            </div>
            <div className="pr-ar-preview">
              <div className="co-row">
                <span className="f-caption">Pratinjau Teks Kitab</span>
                <span style={{ fontSize: 12, color: 'var(--brand-gold)', fontWeight: 600 }}>{SIZE_LABELS[prefs.arabicSize]}</span>
              </div>
              <div className="ar-text" style={{ textAlign: 'center', color: 'var(--ink)', fontSize: arabicSizeToPx(prefs.arabicSize) }}>
                {prefs.showHarakat ? SAMPLE_AR : SAMPLE_AR.replace(HARAKAT_RE, '')}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="f-btn f-btn--primary"
            style={{ width: '100%' }}
            onClick={async () => {
              saveStudyPrefs(prefs);
              try {
                await updatePreferencesMutation.mutateAsync(prefs);
              } catch { /* local prefs still saved */ }
              showToast('Preferensi baca kitab tersimpan & aktif di Ruang Belajar!', 'success');
            }}
          >
            <Icon name="check-circle" size={15} />
            <span>Terapkan Preferensi</span>
          </button>
        </section>
      </div>

      <section className="f-card" style={{ display: 'grid', gap: 14 }}>
        <div className="co-row">
          <div>
            <h2 style={{ margin: '0 0 3px', fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 500 }}>Riwayat Pembayaran</h2>
            <span className="f-caption">Daftar transaksi pendaftaran kelas kajian dan bukti pembayaran resmi.</span>
          </div>
          <span className="f-badge f-badge--gold">{orders.length} Transaksi</span>
        </div>
        <div className="app-table-wrap">
          <table className="app-table">
            <thead>
              <tr>
                <th>Invoice &amp; Tanggal</th>
                <th>Nama Kelas</th>
                <th>Nominal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length ? orders.map(o => (
                <tr key={o.id || o.invoice_no}>
                  <td><strong>#{o.invoice_no}</strong><div className="f-caption">{o.created_at || ''}</div></td>
                  <td>{o.program_title}</td>
                  <td className="f-num" style={{ fontWeight: 600 }}>{formatRupiah(o.amount)}</td>
                  <td>
                    <span className={`f-badge ${o.payment_status === 'paid' ? 'f-badge--success' : 'f-badge--warn'}`}>
                      {o.payment_status === 'paid' ? '● Lunas' : '● Menunggu'}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="f-caption">Belum ada riwayat transaksi.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </PortalLayout>
  );
}
