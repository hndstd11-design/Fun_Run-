import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { QuotaModal } from './components/QuotaModal';
import { ParticipantPage } from './components/ParticipantPage';
import { EVENT_CONFIG } from './config';
import { fetchCompanyLogoDataUrl, fetchRegistrationSummary } from './services/gasApi';
import type { RegistrationSummary, ToastMessage, ToastType } from './types';

export default function PesertaApp() {
  const [summary, setSummary] = useState<RegistrationSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((message: string, type: ToastType) => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await fetchRegistrationSummary();
      setSummary(data);
    } catch {
      // Tetap biarkan angka default hingga endpoint merespons
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadLogo = useCallback(async () => {
    try {
      const res = await fetchCompanyLogoDataUrl(EVENT_CONFIG.logoFileId);
      if (res?.success && res.dataUrl) {
        setLogoDataUrl(res.dataUrl);
      }
    } catch {
      // CompanyLogo memakai fallback Drive URL dan SVG
    }
  }, []);

  useEffect(() => {
    void refreshSummary();
    void loadLogo();
  }, [refreshSummary, loadLogo]);

  const remainingQuota = summary?.remainingQuota ?? EVENT_CONFIG.maxTotalQuota;
  const maxTotalQuota = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
  const isClosed = Boolean(summary?.isClosed || (summary && remainingQuota <= 0));

  const toastClasses: Record<ToastType, string> = {
    success: 'bg-emerald-950/90 border-emerald-400/50 text-emerald-100',
    info: 'bg-emerald-950/90 border-emerald-400/35 text-emerald-100',
    warning: 'bg-amber-950/90 border-amber-400/50 text-amber-100',
    error: 'bg-rose-950/90 border-rose-400/50 text-rose-100',
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-emerald-500/20 bg-[#021c16]/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            Fun Run Ramadhan 2027
          </span>

          <button
            type="button"
            onClick={() => {
              setQuotaModalOpen(true);
              void refreshSummary();
            }}
            className={`px-4 py-2 rounded-lg font-bold text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 ${
              isClosed
                ? 'bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 focus-visible:ring-rose-300'
                : 'bg-amber-400 hover:bg-amber-300 text-emerald-950 focus-visible:ring-amber-300'
            }`}
          >
            {isClosed ? `Kuota Penuh (${maxTotalQuota}/${maxTotalQuota})` : `Sisa Kuota ${remainingQuota}/${maxTotalQuota}`}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {toast && (
          <div
            role="status"
            className={`max-w-4xl mx-auto rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${toastClasses[toast.type]}`}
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

        <ParticipantPage
          summary={summary}
          summaryLoading={summaryLoading}
          onRefreshSummary={() => void refreshSummary()}
          logoDataUrl={logoDataUrl}
          onNotify={notify}
        />
      </main>

      <footer className="border-t border-emerald-500/15 py-6 px-4 sm:px-6 text-center text-xs text-emerald-200/55">
        <p>Fun Run Ramadhan 2027 · Portal Pendaftaran Resmi Peserta</p>
      </footer>

      <QuotaModal
        open={quotaModalOpen}
        onClose={() => setQuotaModalOpen(false)}
        summary={summary}
        loading={summaryLoading}
        onRefresh={() => void refreshSummary()}
      />
    </div>
  );
}
