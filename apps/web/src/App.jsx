import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CheckoutProvider } from './context/CheckoutContext.jsx';

import { HomePage } from './pages/HomePage.jsx';
import { KatalogPage } from './pages/KatalogPage.jsx';
import { DetailKelasPage } from './pages/DetailKelasPage.jsx';
import { IbaratPage } from './pages/IbaratPage.jsx';
import { MasukPage } from './pages/MasukPage.jsx';
import { DaftarPage } from './pages/DaftarPage.jsx';
import { LupaSandiPage } from './pages/LupaSandiPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { KelasSayaPage } from './pages/KelasSayaPage.jsx';
import { PustakaPage } from './pages/PustakaPage.jsx';
import { ProfilPage } from './pages/ProfilPage.jsx';
import { BelajarPage } from './pages/BelajarPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';
import { LegalPage } from './pages/LegalPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: 'var(--ink-muted)', fontSize: 14 }}>
        Memuat sesi akun...
      </div>
    );
  }
  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/masuk?next=${next}`} replace />;
  }
  return children;
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CheckoutProvider>
              <ScrollToTop />
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/index.html" element={<Navigate to="/" replace />} />

                <Route path="/katalog" element={<KatalogPage />} />
                <Route path="/katalog.html" element={<KatalogPage />} />
                <Route path="/kelas-rekaman.html" element={<Navigate to="/katalog" replace />} />

                <Route path="/detail-kelas" element={<DetailKelasPage />} />
                <Route path="/detail-kelas.html" element={<DetailKelasPage />} />
                <Route path="/kelas-mendatang.html" element={<Navigate to="/detail-kelas?slug=khataman-risalah-jamiah" replace />} />

                <Route path="/ibarat" element={<IbaratPage />} />
                <Route path="/ibarat.html" element={<IbaratPage />} />

                <Route path="/masuk" element={<MasukPage />} />
                <Route path="/masuk.html" element={<MasukPage />} />
                <Route path="/daftar" element={<DaftarPage />} />
                <Route path="/daftar.html" element={<DaftarPage />} />
                <Route path="/lupa-sandi" element={<LupaSandiPage />} />
                <Route path="/lupa-sandi.html" element={<LupaSandiPage />} />

                <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
                <Route path="/dashboard.html" element={<RequireAuth><DashboardPage /></RequireAuth>} />
                <Route path="/kelas-saya" element={<RequireAuth><KelasSayaPage /></RequireAuth>} />
                <Route path="/kelas-saya.html" element={<RequireAuth><KelasSayaPage /></RequireAuth>} />
                <Route path="/pustaka" element={<RequireAuth><PustakaPage /></RequireAuth>} />
                <Route path="/pustaka.html" element={<RequireAuth><PustakaPage /></RequireAuth>} />
                <Route path="/profil" element={<RequireAuth><ProfilPage /></RequireAuth>} />
                <Route path="/profil.html" element={<RequireAuth><ProfilPage /></RequireAuth>} />

                <Route path="/belajar" element={<BelajarPage />} />
                <Route path="/belajar.html" element={<BelajarPage />} />

                <Route path="/admin" element={<AdminPage />} />
                <Route path="/admin.html" element={<AdminPage />} />

                <Route path="/privacy" element={<LegalPage kind="privacy" />} />
                <Route path="/privacy.html" element={<LegalPage kind="privacy" />} />
                <Route path="/terms" element={<LegalPage kind="terms" />} />
                <Route path="/terms.html" element={<LegalPage kind="terms" />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </CheckoutProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
