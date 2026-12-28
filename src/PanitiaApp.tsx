import { useCallback, useEffect, useState } from 'react';
import { Copy, X } from 'lucide-react';
import { PanitiaPage } from './components/PanitiaPage';
import { EVENT_CONFIG, getPesertaPageUrl } from './config';
import { fetchCompanyLogoDataUrl } from './services/gasApi';
import type { ToastMessage, ToastType } from './types';

export default function PanitiaApp() {
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((message: string, type: ToastType) => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetchCompanyLogoDataUrl(EVENT_CONFIG.logoFileId);
        if (res?.success && res.dataUrl) {
          setLogoDataUrl(res.dataUrl);
        }
      } catch {
        // Fallback otomatis di CompanyLogo
      }
    })();
  }, []);

  const handleCopyPesertaLink = async () => {
    const url = getPesertaPageUrl();
    try {
      await navigator.clipboard.writeText(url);
      notify(`Link pendaftaran peserta disalin: ${url}`, 'info');
    } catch {
      notify(`Salin manual link pendaftaran: ${url}`, 'info');
    }
  };

  const toastClasses: Record<ToastType, string> = {
    success: 'bg-emerald-950/90 border-emerald-400/50 text-emerald-100',
    info: 'bg-emerald-950/90 border-emerald-400/35 text-emerald-100',
    warning: 'bg-amber-950/90 border-amber-400/50 text-amber-100',
    error: 'bg-rose-950/90 border-rose-400/50 text-rose-100',
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-emerald-500/20 bg-[#021c16]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            Dashboard Panitia
          </span>

          <button
            type="button"
            onClick={() => void handleCopyPesertaLink()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-emerald-400/25 hover:bg-white/5 text-amber-300 font-semibold text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Salin Link Peserta
          </button>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {toast && (
          <div
            role="status"
            className={`max-w-6xl mx-auto rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${toastClasses[toast.type]}`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="text-white/70 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <PanitiaPage logoDataUrl={logoDataUrl} onNotify={notify} />
      </main>

      <footer className="border-t border-emerald-500/15 py-6 px-4 sm:px-6 text-center text-xs text-emerald-200/55">
        <p>Fun Run Ramadhan 2027 · Panel Khusus Panitia Check-In QR</p>
      </footer>
    </div>
  );
}
