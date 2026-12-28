import { useCallback, useEffect, useState } from 'react';
import { PanitiaPage } from './components/PanitiaPage';
import { EVENT_CONFIG } from './config';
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

  return (
    <div className="min-h-screen selection:bg-amber-400 selection:text-emerald-950 relative">
      {/* Ambient Glowing Orbs (matching Apps Script Panitia.html) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 md:py-10">
        <PanitiaPage
          logoDataUrl={logoDataUrl}
          onNotify={notify}
          toast={toast}
          onCloseToast={() => setToast(null)}
        />
      </div>
    </div>
  );
}
